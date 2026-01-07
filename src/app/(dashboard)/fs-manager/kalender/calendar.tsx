'use client';

import type { CalendarEvent } from '@/types';
import React, { useCallback, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import DetailsEvents from './components/details-event';
import useEventCalendar from '@/hooks/use-event-calendar';
import cn from '@/utils/class-names';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useMutation, useQuery } from 'react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useInstructorStore from 'store/fs-manager/instructors';
import toast from 'react-hot-toast';
import { navigate, views as viewsText } from './constants';
import EventItem from './components/event-item';
import { InstructorBookingWizard } from '@/components/booking';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import {
  areIntervalsOverlapping,
  differenceInMinutes,
  format,
  formatISO,
  getDay,
  isAfter,
  isPast,
  parseISO,
  startOfWeek,
} from 'date-fns';
import { de } from 'date-fns/locale';
import withDragAndDrop, {
  EventInteractionArgs,
} from 'react-big-calendar/lib/addons/dragAndDrop';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import { isAxiosError } from 'axios';
import { parse } from 'path';
import { Spinner } from '@heroui/react';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useFsManagerStore from 'store/fs-manager';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';
import { QUERY_KEYS } from '@/config/query-config';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { createCalendarEvent, createPendingRequestEvent } from '@/utils/calendar/createCalendarEvent';
import { useAlert } from '@/hooks/use-alert';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';

const DnDCalendar = withDragAndDrop(Calendar);

const messages = {
  previous: navigate.PREVIOUS,
  next: navigate.NEXT,
  today: navigate.TODAY,
  date: navigate.DATE,
  month: viewsText.MONTH,
  week: viewsText.WEEK,
  work_week: viewsText.WORK_WEEK,
  day: viewsText.DAY,
  agenda: viewsText.AGENDA,
  allDay: viewsText.ALLDAY,
  event: viewsText.EVENT,
  noEventsInRange: viewsText.NOEVENTSINRANGE,
  showMore: (number: number) => `+${number} ${viewsText.SHOWMORE}`,
  time: viewsText.TIME,
  tomorrow: viewsText.TOMORROW,
  yesterday: viewsText.YESTERDAY,
};

// Configure the localizer
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: {
    de: de, // Add the locale(s) you want to support
  },
});

// rbc-active -> black button active
const calendarToolbarClassName =
  '[&_.rbc-toolbar_.rbc-toolbar-label]:whitespace-nowrap [&_.rbc-toolbar_.rbc-toolbar-label]:my-2 [&_.rbc-toolbar]:flex [&_.rbc-toolbar]:flex-col [&_.rbc-toolbar]:items-center @[56rem]:[&_.rbc-toolbar]:flex-row [&_.rbc-btn-group_button:hover]:bg-gray-300 [&_.rbc-btn-group_button]:duration-200 [&_.rbc-btn-group_button.rbc-active:hover]:bg-gray-600 dark:[&_.rbc-btn-group_button.rbc-active:hover]:bg-gray-300 [&_.rbc-btn-group_button.rbc-active:hover]:text-gray-50 dark:[&_.rbc-btn-group_button.rbc-active:hover]:text-gray-900';

export default function FSCalendar() {
  const { events, setEvents } = useEventCalendar();
  const { openModal, closeModal } = useStackedModal();
  const openConfirmationModal = useConfirmationModal();
  const store = useInstructorStore();
  const vehicleStore = useVehicleStore();
  const { t } = useCommonTranslation();

  // RBAC: Check if user can manage bookings
  const { can } = useAuth();
  const canManageBookings = can.hasPermission(PERMISSIONS.MANAGE_BOOKINGS);
  const [selectedDate, setSelectedDate] = useLocalStorage<Date>(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SELECTED_DATE,
    new Date()
  );
  const [selectedMode, setSelectedMode] = useLocalStorage<View>(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SELECTED_MODE,
    'week'
  );
  const showAlert = useAlert();

  const [currentDate, setCurrentDate] = React.useState(
    selectedDate ? new Date(selectedDate) : new Date()
  );
  const calendarMode = useFsManagerStore().calendarMode;

  // Start and end of month for api fetch filtering
  const fetchStart = startOfMonth(subMonths(currentDate, 1));
  const fetchEnd = endOfMonth(addMonths(currentDate, 1));

  // Instructor and vehicle ids for api appointment fetching
  const instructorId = store.calendarSelected;
  const vehicleId = vehicleStore.calendarSelected;

  const instructorAvailability = instructorId
    ? store.getInstructor(instructorId)?.availability
    : null;

  const calendarEvents = useQuery(
    [
      calendarMode === 'vehicle'
        ? QUERY_KEYS.VEHICLE_APPOINTMENTS
        : QUERY_KEYS.INSTRUCTOR_APPOINTMENTS,
      calendarMode === 'vehicle' ? vehicleId : instructorId,
      fetchStart.toISOString(),
      fetchEnd.toISOString(),
    ],
    async () => {
      if (calendarMode === 'vehicle' && vehicleId) {
        return vehicleApi.getAppointments(vehicleId as string, {
          start: fetchStart.toISOString(),
          end: fetchEnd.toISOString(),
        });
      }
      if (calendarMode === 'instructor' && instructorId) {
        return instructorApi.getAppointments(instructorId as string, {
          start: fetchStart.toISOString(),
          end: fetchEnd.toISOString(),
        });
      }
      // Return a resolved promise if neither is valid, so no request is made
      return Promise.resolve({ data: [] });
    },
    {
      // Silent failure - no toast on error (user may not have permission)
      onError: () => {
        console.warn('Failed to load calendar appointments');
      },
      refetchInterval: 1 * 60 * 1000,
      enabled:
        (calendarMode === 'instructor' && Boolean(instructorId)) ||
        (calendarMode === 'vehicle' && Boolean(vehicleId)),
    }
  );

  // Fetch pending booking requests for the instructor (shows on calendar as pending)
  const pendingRequestsQuery = useQuery(
    ['pending-booking-requests', instructorId, fetchStart.toISOString(), fetchEnd.toISOString()],
    async () => {
      if (!instructorId || calendarMode !== 'instructor') {
        return { data: [] };
      }
      return trainingAppointmentsApi.getPendingBookingRequests({
        instructor_id: instructorId,
        start_date: fetchStart.toISOString(),
        end_date: fetchEnd.toISOString(),
      });
    },
    {
      enabled: calendarMode === 'instructor' && Boolean(instructorId),
      refetchInterval: 1 * 60 * 1000,
    }
  );

  // Merge appointments and pending requests into events
  React.useEffect(() => {
    if (calendarEvents.data?.data) {
      // Ensure data is an array before mapping (backend returns array directly)
      const appointmentsData = Array.isArray(calendarEvents.data.data)
        ? calendarEvents.data.data
        : [];
      const appointmentEvents: CalendarEvent[] = appointmentsData.map(createCalendarEvent);
      const pendingEvents: CalendarEvent[] = (pendingRequestsQuery.data?.data || []).map(createPendingRequestEvent);

      // Merge both arrays - pending requests appear alongside appointments
      setEvents([...appointmentEvents, ...pendingEvents]);
    }
  }, [calendarEvents.data, pendingRequestsQuery.data, setEvents]);

  React.useEffect(() => {
    if (
      (calendarMode === 'instructor' && instructorId) ||
      (calendarMode === 'vehicle' && vehicleId)
    ) {
      calendarEvents.refetch();
      if (calendarMode === 'instructor') {
        pendingRequestsQuery.refetch();
      }
    } else {
      setEvents([]);
    }
  }, [calendarMode, instructorId, vehicleId]);

  // Map JavaScript day index (0=Sunday) to database day enum values (English uppercase)
  const dayMap: Record<number, string> = {
    0: 'SUNDAY',
    1: 'MONDAY',
    2: 'TUESDAY',
    3: 'WEDNESDAY',
    4: 'THURSDAY',
    5: 'FRIDAY',
    6: 'SATURDAY',
  };

  // Helper to check if a time range is within instructor availability
  const isWithinAvailability = useCallback(
    (
      start: Date,
      end: Date
    ): {
      isWithin: boolean;
      availableFrom?: string;
      availableTill?: string;
    } => {
      if (!instructorAvailability) return { isWithin: true };

      const dayOfWeek = start.getDay();
      const dayName = dayMap[dayOfWeek];

      const availability = instructorAvailability.find(
        (a) => a.day.toString().toUpperCase() === dayName
      );

      if (!availability || !availability.is_available) {
        return { isWithin: false };
      }

      const startHour = start.getHours();
      const startMinutes = start.getMinutes();
      const endHour = end.getHours();
      const endMinutes = end.getMinutes();

      const [fromHour, fromMin] = availability.from_time.split(':').map(Number);
      const [tillHour, tillMin] = availability.till_time.split(':').map(Number);

      const startTime = startHour * 60 + startMinutes;
      const endTime = endHour * 60 + endMinutes;
      const availFrom = fromHour * 60 + fromMin;
      const availTill = tillHour * 60 + tillMin;

      const isWithin = startTime >= availFrom && endTime <= availTill;

      return {
        isWithin,
        availableFrom: availability.from_time,
        availableTill: availability.till_time,
      };
    },
    [instructorAvailability]
  );

  const handleSelectSlot = useCallback(
    ({ start, end }: { start: Date; end: Date }) => {
      // RBAC: Check if user can manage bookings
      if (!canManageBookings) {
        showAlert({
          title: t('permissions.accessDenied'),
          description: t('permissions.noBookingPermission'),
          cancelButton: {
            label: t('dialogs.buttons.close'),
            onClick: closeModal,
          },
        });
        return;
      }

      // Ensure both dates and times are not in the past
      const now = new Date();
      const isStartValid = isAfter(start, now);
      const isEndValid = isAfter(end, start);

      if (isStartValid && isEndValid) {
        // Get the full instructor object from the store
        const instructor = instructorId
          ? store.getInstructor(instructorId)
          : null;

        if (instructor && instructorId) {
          // Check if the selected time is within instructor availability
          const availabilityCheck = isWithinAvailability(start, end);

          // Calculate duration from selected time range
          const durationMins = differenceInMinutes(end, start);

          const openBookingWizard = () => {
            openModal(
              <InstructorBookingWizard
                instructor={instructor}
                initialSlot={{
                  date: start,
                  startTime: start,
                  endTime: end,
                  durationMins,
                }}
                onClose={closeModal}
                onSuccess={() => {
                  // Refetch appointments after successful booking
                  calendarEvents.refetch();
                }}
              />,
              {
                size: '4xl',
                isDismissible: false,
                isKeyboardDismissDisabled: true,
              }
            );
          };

          // Show warning if booking outside availability hours
          if (!availabilityCheck.isWithin) {
            const dayName = format(start, 'EEEE', { locale: de });
            const availabilityInfo = availabilityCheck.availableFrom
              ? `Der Fahrlehrer ist an diesem Tag von ${availabilityCheck.availableFrom} bis ${availabilityCheck.availableTill} Uhr verfügbar.`
              : `Der Fahrlehrer ist an diesem Tag nicht verfügbar.`;

            showAlert({
              title: 'Außerhalb der Verfügbarkeit',
              description: (
                <>
                  Der ausgewählte Zeitraum ({format(start, 'HH:mm')} -{' '}
                  {format(end, 'HH:mm')} Uhr am {dayName}) liegt außerhalb der
                  regulären Verfügbarkeit des Fahrlehrers.
                  <br />
                  <br />
                  {availabilityInfo}
                  <br />
                  <br />
                  Möchten Sie trotzdem fortfahren?
                </>
              ),
              actionButton: {
                label: 'Trotzdem fortfahren',
                onClick: openBookingWizard,
              },
              cancelButton: {
                label: t('dialogs.buttons.cancel'),
                onClick: closeModal,
              },
            });
          } else {
            // Within availability - open booking wizard directly
            openBookingWizard();
          }
        }
      } else {
        showAlert({
          title: 'Unzulässiger Zeitraum',
          description: (
            <>
              Datum von {format(start, 'd MMMM yyyy HH:mm', { locale: de })} bis{' '}
              {format(end, 'd MMMM yyyy HH:mm', { locale: de })} liegt in der
              Vergangenheit! Wähl einen Datumsbereich in der Zukunft.
            </>
          ),
          cancelButton: {
            label: t('dialogs.buttons.close'),
            onClick: closeModal,
          },
        });
      }
    },
    [
      canManageBookings,
      openModal,
      instructorId,
      showAlert,
      store,
      calendarEvents,
      isWithinAvailability,
      closeModal,
      t,
    ]
  );

  const handleSelectEvent = React.useCallback(
    (event: object, _: React.SyntheticEvent<HTMLElement>) => {
      const calendarEvent = event as CalendarEvent; // Type assertion
      openModal(
        <DetailsEvents closeModal={closeModal} event={calendarEvent} />,
        {
          isDismissible: false,
          isKeyboardDismissDisabled: true,
          size: '2xl',
        }
      );
    },
    [openModal, events]
  );

  // Handles updating drive appointment
  const mutateEvent = useMutation({
    mutationKey: 'update-appointment',
    mutationFn: (data: any) =>
      trainingAppointmentsApi.updateDriveAppointment(data.id, data.payload),
    onSuccess: (response) => {
      const event = response.data;
      setEvents((prev) =>
        prev.map((e) =>
          e.id === event.id ? { ...e, ...createCalendarEvent(event) } : e
        )
      );
      toast.success(t('toast.success.updated'));
    },
    onError: (error) => {
      if (isAxiosError(error) && error.status === 409) {
        if (!error.response?.data?.success) {
          openConfirmationModal({
            title: 'Nicht verfügbar',
            description: error.response?.data?.message ?? error.message,
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
        } else {
          openConfirmationModal({
            title: 'Terminüberschneidung',
            description:
              'Der Termin überschneidet sich mit einem anderen Termin',
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
        }
      } else {
        toast.error(
          'Fehler beim Aktualisieren des Termins. Versuch es noch einmal.'
        );
      }
    },
  });

  // Handle event change
  const handleEventChange = React.useCallback(
    async (props: EventInteractionArgs<any>) => {
      // RBAC: Check if user can manage bookings
      if (!canManageBookings) {
        showAlert({
          title: t('permissions.accessDenied'),
          description: t('permissions.noBookingPermission'),
          cancelButton: {
            label: t('dialogs.buttons.close'),
            onClick: closeModal,
          },
        });
        return;
      }

      try {
        const { event, start, end }: any = props;

        // Check if the new time conflicts with any existing event
        const isOverlapping = events.some((e) => {
          if (e.id === event.id) return false; // Skip the dragged event itself

          return areIntervalsOverlapping(
            { start: start, end: end },
            { start: e.start, end: e.end },
            { inclusive: false }
          );
        });

        if (isOverlapping) {
          openConfirmationModal({
            title: 'Terminüberschneidung',
            description:
              'Der Termin überschneidet sich mit einem anderen Termin',
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
          return;
        }

        if (isPast(start) || isPast(end)) {
          openConfirmationModal({
            title: 'Vergangene Termine nicht zulässig',
            description: 'Der Termin darf nicht in der Vergangenheit liegen.',
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
          return;
        }

        if (differenceInMinutes(start, end) % 45 !== 0) {
          openConfirmationModal({
            title: 'Terminüberschneidung',
            description:
              'Bitte wähl eine Zeit, die im 45-Minuten-Intervall liegt.',
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
          return;
        }
        const data = {
          id: event.id,
          payload: {
            start: formatISO(start),
            end: formatISO(end),
            instructor: event.instructorId,
          },
        };

        const prevData = events;

        showAlert({
          title: 'Termin aktualisieren?',
          description: `Der Termin wird geändert und beginnt am ${format(
            start,
            "d. MMMM yyyy 'um' HH:mm",
            {
              locale: de,
            }
          )} Uhr und endet am ${format(end, "d. MMMM yyyy 'um' HH:mm", {
            locale: de,
          })} Uhr.`,
          actionButton: {
            label: 'Aktualisieren',
            onClick: async () => {
              try {
                // Optimistically update the UI
                await mutateEvent.mutateAsync(data);
              } catch (error) {
                setEvents(prevData);
                return;
              }
            },
            isDisabled: mutateEvent.isLoading,
          },
          cancelButton: {
            label: t('dialogs.buttons.cancel'),
            isDisabled: mutateEvent.isLoading,
            onClick: () => setEvents(prevData),
          },
        });

        // Optimistically update UI
        setEvents((prev) =>
          prev.map((e) =>
            e.id === data.id
              ? {
                  ...e,
                  start: parseISO(data.payload.start),
                  end: parseISO(data.payload.end),
                }
              : e
          )
        );
      } catch (error) {
        toast.error('Bei der Anfrage ist etwas schief gegangen.');
      }
    },
    [setEvents, events, mutateEvent, canManageBookings, showAlert, closeModal, t]
  );

  const today = new Date();

  // Calculate scroll time based on instructor availability
  const scrollToTime = useMemo(() => {
    const viewDate = currentDate || today;
    const dayOfWeek = viewDate.getDay();
    const dayName = dayMap[dayOfWeek];

    // Find availability for the current view day
    const availability = instructorAvailability?.find(
      (a) => a.day.toString().toUpperCase() === dayName
    );

    // Default to 8:00 AM, or use instructor's availability start time
    let scrollHour = 8;
    let scrollMinutes = 0;

    if (availability?.is_available && availability.from_time) {
      const [hour, minutes] = availability.from_time.split(':').map(Number);
      // Scroll to 30 minutes before availability starts for better UX
      scrollHour = Math.max(0, hour - 1);
      scrollMinutes = minutes;
    }

    return new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      viewDate.getDate(),
      scrollHour,
      scrollMinutes
    );
  }, [currentDate, instructorAvailability, today]);

  const { views, formats } = useMemo(
    () => ({
      views: {
        month: true,
        week: true,
        day: true,
        agenda: true,
      },
      formats: {
        dateFormat: 'd', // Day of the month
        weekdayFormat: (date: Date, culture: any, localizer: any) =>
          localizer.format(date, 'dd', culture), // Short weekday (Mo, Di, Mi...)
        dayFormat: (date: Date, culture: any, localizer: any) =>
          localizer.format(date, 'dd, d. MMM', culture), // "Montag, 5. Februar"
        timeGutterFormat: (date: Date, culture: any, localizer: any) =>
          localizer.format(date, 'HH:mm', culture), // "13:45"
      },
    }),
    []
  );

  const TimeSlotWrapper = ({ children, value }: any) => {
    const date = new Date(value);
    const dayOfWeek = date.getDay(); // Get the day index (0=Sunday, 1=Monday, etc.)
    const hour = date.getHours();
    const minutes = date.getMinutes();
    const dayName = dayMap[dayOfWeek]; // Get database day enum (MONDAY, TUESDAY, etc.)

    // If calendarMode is 'vehicle', only weekends are unavailable
    if (calendarMode === 'vehicle' && vehicleId) {
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      return (
        <div className={`rbc-time-slot ${isWeekend ? 'bg-gray-100' : ''}`}>
          {children}
        </div>
      );
    }

    // Find availability for the given day (compare uppercase day names)
    const availability = instructorAvailability
      ? instructorAvailability.find(
          (a) => a.day.toString().toUpperCase() === dayName
        )
      : null;

    let isUnavailable = true;

    if (availability && availability.is_available) {
      const fromTime = new Date(`1970-01-01T${availability.from_time}`);
      const tillTime = new Date(`1970-01-01T${availability.till_time}`);

      const currentTime = new Date(
        `1970-01-01T${hour.toString().padStart(2, '0')}:${minutes
          .toString()
          .padStart(2, '0')}:00`
      );

      // Mark as unavailable if the time falls outside the availability range
      isUnavailable = currentTime < fromTime || currentTime >= tillTime;
    } else {
      isUnavailable = true;
    }

    return (
      <div className={`rbc-time-slot ${isUnavailable ? 'bg-gray-100' : ''}`}>
        {children}
      </div>
    );
  };

  const onSelecting = ({ start, end }: { start: Date; end: Date }) => {
    // Check if selected range overlaps with any existing event
    const isOverlapping = events.some((event) => {
      return (
        (start >= event.start && start < event.end) || // Start falls inside an event
        (end > event.start && end <= event.end) || // End falls inside an event
        (start <= event.start && end >= event.end) // Selection fully covers an event
      );
    });

    return !isOverlapping; // Allow selection only if there's no overlap
  };

  return (
    <div className=" relative overflow-hidden rounded-md @container">
      {calendarEvents.isLoading && (
        <div className="absolute left-1/2 top-1/2 z-10 flex h-full w-full -translate-x-1/2 -translate-y-1/2 transform items-center justify-center bg-default-500 bg-opacity-10 ease-in-out dark:bg-default-100 dark:bg-opacity-10 ">
          <Spinner
            variant="gradient"
            color="primary"
            className="scale-150 transform"
            classNames={{ label: 'text-[0.6rem]' }}
            label="Daten werden geladen..."
          />
        </div>
      )}

      <DnDCalendar
        localizer={localizer}
        events={events}
        views={views}
        formats={formats}
        defaultView={selectedMode ? selectedMode : 'week'}
        onView={(view) => setSelectedMode(view)}
        timeslots={4}
        step={15}
        culture={'de'}
        defaultDate={selectedDate}
        onNavigate={(date) => {
          setCurrentDate(date);
          setSelectedDate(date);
        }}
        startAccessor={(event: any) => new Date(event.start as string)} // Ensure it returns a Date
        endAccessor={(event: any) => new Date(event.end as string)} // Ensure it returns a Date
        dayLayoutAlgorithm="no-overlap"
        onSelectEvent={handleSelectEvent}
        onSelectSlot={handleSelectSlot}
        draggableAccessor={(e: any) => e.isDraggable}
        resizableAccessor={(e: any) => e.isResizable}
        resizable={true}
        selectable
        scrollToTime={scrollToTime}
        className={cn(
          'h-[650px] md:h-full md:max-h-[1100px] md:min-h-[1000px]',
          calendarToolbarClassName
        )}
        components={{
          timeSlotWrapper: TimeSlotWrapper,
          event: (props) => (
            <EventItem {...props} event={props.event as CalendarEvent} />
          ),
        }}
        onEventDrop={handleEventChange} // Enable drag-and-drop
        onEventResize={handleEventChange}
        messages={messages}
        onSelecting={onSelecting}
      />
    </div>
  );
}
