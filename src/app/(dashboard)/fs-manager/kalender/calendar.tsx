'use client';

import type { CalendarEvent } from '@/types';
import React, { useCallback, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import DetailsEvents from './components/details-event';
import useEventCalendar from '@/hooks/use-event-calendar';
import cn from '@/utils/class-names';
import { useMutation, useQuery } from 'react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useInstructorStore from 'store/fs-manager/instructors';
import toast from 'react-hot-toast';
import { navigate, views as viewsText } from './constants';
import EventItem from './components/event-item';
import NewAppointmentView from './components/create-appointment';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import {
  areIntervalsOverlapping,
  differenceInMinutes,
  format,
  formatISO,
  getDay,
  isAfter,
  isEqual,
  isFuture,
  isPast,
  parseISO,
  startOfWeek,
} from 'date-fns';
import { useAlertDialog } from '@/hooks/use-alert-dialog';
import { de } from 'date-fns/locale';
import withDragAndDrop, {
  EventInteractionArgs,
} from 'react-big-calendar/lib/addons/dragAndDrop';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import { toast as sonner } from 'sonner';
import AlertComponent from '@/components/ui/alert-component';
import { trainingAppointmentsApi } from '@/data/api/fs-manager/training-appointments';
import { isAxiosError } from 'axios';
import { parse } from 'path';
import { useTheme } from 'next-themes';
import { Spinner } from '@heroui/react';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useFsManagerStore from 'store/fs-manager';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';
import { QUERY_KEYS } from '@/config/query-config';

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
  const { openModal, closeModal } = useCustomModal();
  const store = useInstructorStore();
  const vehicleStore = useVehicleStore();
  const theme = useTheme();
  const [selectedDate, setSelectedDate] = useLocalStorage<Date>(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SELECTED_DATE,
    new Date()
  );
  const [selectedMode, setSelectedMode] = useLocalStorage<View>(
    LOCAL_STORAGE_KEYS.FS_MANAGER_CALENDAR_SELECTED_MODE,
    'week'
  );

  const { showDialog } = useAlertDialog();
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
      onSuccess: (response) => {
        const data = response.data;

        const eventData: CalendarEvent[] = data.map((appointment) => {
          return {
            status: appointment.status as TrainingAppointmentStatus,
            start: new Date(appointment.start),
            ...(appointment.class && {
              class: appointment.class,
            }),
            end: new Date(appointment.end),
            title: appointment.type,
            allDay: false,
            id: appointment.id,
            product: appointment.product,
            description: `${appointment.type} mit ${
              appointment.student.first_name
            } ${appointment.student.last_name} um ${format(
              parseISO(appointment.start),
              'HH:mm'
            )} Uhr.`,
            type: appointment.type,
            participants: [
              `${appointment.student.first_name} ${appointment.student.last_name}`,
            ],
            ...(appointment.vehicle && {
              vehicles: [`${appointment.vehicle?.name}`],
            }),
            isDraggable:
              isFuture(parseISO(appointment.start)) &&
              isFuture(parseISO(appointment.end)) &&
              (appointment.status === TrainingAppointmentStatus.PENDING ||
                appointment.status === TrainingAppointmentStatus.PLANNED),
            isResizable:
              isFuture(parseISO(appointment.start)) &&
              isFuture(parseISO(appointment.end)) &&
              (appointment.status === TrainingAppointmentStatus.PENDING ||
                appointment.status === TrainingAppointmentStatus.PLANNED),
            ...(appointment.instructor_id && {
              instructorId: appointment.instructor_id,
              student: appointment.student,
              ...(appointment.instructor && {
                instructor: `${appointment.instructor?.first_name} ${appointment.instructor?.middle_name} ${appointment.instructor?.last_name}`,
              }),
              email_invoice: appointment.email_invoice,
              ...(appointment.vehicle_id && {
                vehicle_id: appointment.vehicle_id,
              }),
              student_id: appointment.student_id,
              created_at: parseISO(appointment.created_at as string),
              ...(appointment.updated_at && {
                updated_at: parseISO(appointment.updated_at),
              }),
            }),
          };
        });
        setEvents(eventData);
      },
      onError: () => {
        toast.error('Fehler beim Laden von Terminen. Versuch es noch einmal.');
      },
      refetchInterval: 1 * 60 * 1000,
      enabled:
        (calendarMode === 'instructor' && Boolean(instructorId)) ||
        (calendarMode === 'vehicle' && Boolean(vehicleId)),
    }
  );

  React.useEffect(() => {
    if (
      (calendarMode === 'instructor' && instructorId) ||
      (calendarMode === 'vehicle' && vehicleId)
    ) {
      calendarEvents.refetch();
    } else {
      setEvents([]);
    }
  }, [calendarMode, instructorId, vehicleId]);

  const handleSelectSlot = useCallback(
    ({ start, end }: { start: Date; end: Date }) => {
      // Ensure both dates and times are not in the past
      const now = new Date();
      const isStartValid = isAfter(start, now);
      const isEndValid = isAfter(end, start);

      if (isStartValid && isEndValid) {
        instructorId &&
          openModal({
            view: (
              <NewAppointmentView
                startDate={start}
                selectedInstructor={instructorId}
                endDate={end}
                onClose={closeModal}
              />
            ),
            backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
            size: '5xl',
            isDismissible: false,
            isKeyboardDismissDisabled: true,
            placement: 'bottom-center',
          });
      } else {
        showDialog({
          title: 'Unzulässiger Zeitraum',
          description: `Datum von ${format(start, 'd MMMM yyyy HH:mm', {
            locale: de,
          })} bis ${format(end, 'd MMMM yyyy HH:mm', {
            locale: de,
          })} liegt in der Vergangenheit! Wähl einen Datumsbereich in der Zukunft.`,
          action: { text: 'Erneut wählen', onClick: () => null },
        });
      }
    },
    [openModal]
  );

  const handleSelectEvent = React.useCallback(
    (event: object, _: React.SyntheticEvent<HTMLElement>) => {
      const calendarEvent = event as CalendarEvent; // Type assertion
      openModal({
        view: <DetailsEvents closeModal={closeModal} event={calendarEvent} />,
        isDismissible: false,
        isKeyboardDismissDisabled: true,
        size: '2xl',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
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
          e.id === event.id
            ? { ...e, start: parseISO(event.start), end: parseISO(event.end) }
            : e
        )
      );
      toast.success('Der Termin wurde aktualisiert.');
    },
    onError: (error) => {
      if (isAxiosError(error) && error.status === 409) {
        if (!error.response?.data?.success) {
          sonner(
            <AlertComponent
              description={error.response?.data?.message ?? error.message}
              title={'Nicht verfügbar'}
              color="warning"
            />,
            {
              closeButton: true,
              style: {
                backgroundColor: 'transparent',
                padding: 0,
                margin: 0,
                borderColor: 'transparent',
                boxShadow: 'none',
                border: '0px',
              },
            }
          );
        } else {
          sonner(
            <AlertComponent
              description={
                'Der Termin überschneidet sich mit einem anderen Termin'
              }
              title={'Terminüberschneidung'}
              color="danger"
            />,
            {
              closeButton: true,
              style: {
                backgroundColor: 'transparent',
                padding: 0,
                margin: 0,
                borderColor: 'transparent',
                boxShadow: 'none',
                border: '0px',
              },
            }
          );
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
          return sonner(
            <AlertComponent
              description={`Der Termin überschneidet sich mit einem anderen Termin`}
              title={'Terminüberschneidung'}
              color="danger"
            />,
            {
              closeButton: true,
              style: {
                backgroundColor: 'transparent',
                padding: 0,
                margin: 0,
                borderColor: 'transparent',
                boxShadow: 'none',
                border: '0px',
              },
            }
          );
        }

        if (isPast(start) || isPast(end)) {
          sonner(
            <AlertComponent
              description={`Der Termin darf nicht in der Vergangenheit liegen.`}
              title={'Vergangene Termine nicht zulässig'}
              color="warning"
            />,
            {
              closeButton: true,
              style: {
                backgroundColor: 'transparent',
                padding: 0,
                margin: 0,
                borderColor: 'transparent',
                boxShadow: 'none',
                border: '0px',
              },
            }
          );
        } else {
          if (!isEqual(start, event.start) || !isEqual(end, event.end)) {
            if (differenceInMinutes(start, end) % 45 !== 0) {
              return sonner(
                <AlertComponent
                  description="Bitte wähl eine Zeit, die im 45-Minuten-Intervall liegt."
                  title={'Terminüberschneidung'}
                  color="warning"
                />,
                {
                  closeButton: true,
                  style: {
                    backgroundColor: 'transparent',
                    padding: 0,
                    margin: 0,
                    borderColor: 'transparent',
                    boxShadow: 'none',
                    border: '0px',
                  },
                }
              );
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

            showDialog({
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
              action: {
                text: 'Aktualisieren',
                onClick: async () => {
                  try {
                    // Optimistically update the UI
                    await mutateEvent.mutateAsync(data);
                  } catch (error) {
                    setEvents(prevData);
                    return;
                  }
                },
                disabled: mutateEvent.isLoading,
              },
              cancel: {
                text: 'Abbrechen',
                disabled: mutateEvent.isLoading,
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
          }
        }
      } catch (error) {
        toast.error('Bei der Anfrage ist etwas schief gegangen.');
      }
    },
    [setEvents, events, mutateEvent]
  );

  const dayMap: Record<number, string> = {
    0: 'Sonntag',
    1: 'Montag',
    2: 'Dienstag',
    3: 'Mittwoch',
    4: 'Donnerstag',
    5: 'Freitag',
    6: 'Samstag',
  };

  const today = new Date();

  const { views, scrollToTime, formats } = useMemo(
    () => ({
      views: {
        month: true,
        week: true,
        day: true,
        agenda: true,
      },
      scrollToTime: new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        8
      ),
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
    const germanDay = dayMap[dayOfWeek]; // Convert to German day name

    // If calendarMode is 'vehicle', only weekends are unavailable
    if (calendarMode === 'vehicle' && vehicleId) {
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      return (
        <div className={`rbc-time-slot ${isWeekend ? 'bg-gray-100' : ''}`}>
          {children}
        </div>
      );
    }

    // Find availability for the given day
    const availability = instructorAvailability
      ? instructorAvailability.find(
          (a) => a.day.toString().toLowerCase() === germanDay.toLowerCase()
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
