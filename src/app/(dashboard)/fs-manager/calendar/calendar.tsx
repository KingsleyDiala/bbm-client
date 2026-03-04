'use client';

import type { CalendarEvent } from '@/types';
import React, { useCallback, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import DetailsEvents from './components/details-event';
import useEventCalendar from '@/hooks/use-event-calendar';
import cn from '@/utils/class-names';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useMutation, useQuery } from '@tanstack/react-query';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import useInstructorStore from 'store/fs-manager/instructors';
import type { TInstructor } from 'store/fs-manager/types';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import toast from 'react-hot-toast';
import EventItem from './components/event-item';
import {
  InstructorBookingWizard,
  VehicleBookingWizard,
} from '@/components/booking';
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
  isValid,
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
import { parse } from 'date-fns';
import { Spinner } from '@heroui/react';
import {
  PiGearSix,
  PiCalendarBlankBold,
  PiProhibitBold,
  PiClockBold,
  PiSquaresFourBold,
  PiHourglassBold,
  PiEyeBold,
} from 'react-icons/pi';
import { Title } from '@/components/ui/text';
import useVehicleStore from 'store/fs-manager/vehicle-store';
import useFsManagerStore from 'store/fs-manager';
import useLocalStorage from 'react-use/lib/useLocalStorage';
import { LOCAL_STORAGE_KEYS } from '@/config/local-storage';
import { QUERY_KEYS } from '@/config/query-config';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import {
  createCalendarEvent,
  createPendingRequestEvent,
} from '@/utils/calendar/createCalendarEvent';
import { useAlert } from '@/hooks/use-alert';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';
import { Switch } from 'rizzui';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const DnDCalendar = withDragAndDrop(Calendar);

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

// Memoized TimeSlotWrapper component to avoid re-creation on every render
interface TimeSlotWrapperProps {
  children: React.ReactNode;
  value: Date;
  calendarMode: 'instructor' | 'vehicle';
  vehicleId?: string;
  instructorAvailability?: Array<{
    day: string;
    is_available: boolean;
    from_time: string;
    till_time: string;
  }> | null;
}

const TimeSlotWrapper = React.memo(
  ({
    children,
    value,
    calendarMode,
    vehicleId,
    instructorAvailability,
  }: TimeSlotWrapperProps) => {
    const date = new Date(value);
    const dayOfWeek = date.getDay();
    const hour = date.getHours();
    const minutes = date.getMinutes();
    const dayName = dayMap[dayOfWeek];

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
  }
);

TimeSlotWrapper.displayName = 'TimeSlotWrapper';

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
  const { showError } = useFeedbackModal();

  // Deep-link support: read URL search params for appointment navigation
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const deepLinkDate = searchParams.get('date');
  const deepLinkAppointmentId = searchParams.get('appointmentId');

  // Localized messages for react-big-calendar
  // Note: Using type assertion as translation types may need regeneration
  const messages = useMemo(
    () => ({
      previous: t('calendar.navigate.previous' as any),
      next: t('calendar.navigate.next' as any),
      today: t('calendar.navigate.today' as any),
      date: t('calendar.navigate.date' as any),
      month: t('calendar.views.month' as any),
      week: t('calendar.views.week' as any),
      work_week: t('calendar.views.workWeek' as any),
      day: t('calendar.views.day' as any),
      agenda: t('calendar.views.agenda' as any),
      allDay: t('calendar.views.allDay' as any),
      event: t('calendar.views.event' as any),
      noEventsInRange: t('calendar.views.noEventsInRange' as any),
      showMore: (number: number) =>
        `+${number} ${t('calendar.views.showMore' as any)}`,
      time: t('calendar.views.time' as any),
      tomorrow: t('calendar.views.tomorrow' as any),
      yesterday: t('calendar.views.yesterday' as any),
    }),
    [t]
  );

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

  // Use deep-link date if present, otherwise fall back to localStorage/default
  const [currentDate, setCurrentDate] = React.useState(() => {
    if (deepLinkDate) {
      const parsed = parseISO(deepLinkDate);
      if (isValid(parsed)) return parsed;
    }
    return selectedDate ? new Date(selectedDate) : new Date();
  });
  const {
    calendarMode,
    showWeekends,
    setShowWeekends,
    showCancelled,
    setShowCancelled,
    showPendingRequests,
    setShowPendingRequests,
    defaultView,
    setDefaultView,
    startHour,
    setStartHour,
    timeSlotInterval,
    setTimeSlotInterval,
  } = useFsManagerStore();

  // Settings dropdown state - lifted here to persist across toolbar re-renders
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  // Filter events based on settings
  const visibleEvents = useMemo(() => {
    return events.filter((event) => {
      if (
        event.status === TrainingAppointmentStatus.CANCELLED &&
        !showCancelled
      )
        return false;
      if ((event as any).isPendingRequest && !showPendingRequests) return false;
      return true;
    });
  }, [events, showCancelled, showPendingRequests]);

  // Start and end of month for api fetch filtering
  const fetchStart = startOfMonth(subMonths(currentDate, 1));
  const fetchEnd = endOfMonth(addMonths(currentDate, 1));

  // Instructor and vehicle ids for api appointment fetching
  const instructorId = store.calendarSelected;
  const vehicleId = vehicleStore.calendarSelected;

  const instructorAvailability = instructorId
    ? store.getInstructor(instructorId)?.availability
    : null;

  const calendarEvents = useQuery({
    queryKey: [
      calendarMode === 'vehicle'
        ? QUERY_KEYS.VEHICLE_APPOINTMENTS
        : QUERY_KEYS.INSTRUCTOR_APPOINTMENTS,
      calendarMode === 'vehicle' ? vehicleId : instructorId,
      fetchStart.toISOString(),
      fetchEnd.toISOString(),
    ],
    queryFn: async () => {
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
    // Silent failure - no toast on error (user may not have permission)
    refetchInterval: 1 * 60 * 1000,
    enabled:
      (calendarMode === 'instructor' && Boolean(instructorId)) ||
      (calendarMode === 'vehicle' && Boolean(vehicleId)),
  });

  // Handle calendar events error silently (TanStack Query v5 pattern)
  React.useEffect(() => {
    if (calendarEvents.error) {
      console.warn('Failed to load calendar appointments', calendarEvents.error);
    }
  }, [calendarEvents.error]);

  // Fetch pending booking requests for the instructor (shows on calendar as pending)
  const pendingRequestsQuery = useQuery({
    queryKey: [
      'pending-booking-requests',
      instructorId,
      fetchStart.toISOString(),
      fetchEnd.toISOString(),
    ],
    queryFn: async () => {
      if (!instructorId || calendarMode !== 'instructor') {
        return { data: [] };
      }
      return trainingAppointmentsApi.getPendingBookingRequests({
        instructor_id: instructorId,
        start_date: fetchStart.toISOString(),
        end_date: fetchEnd.toISOString(),
      });
    },
    enabled: calendarMode === 'instructor' && Boolean(instructorId),
    refetchInterval: 1 * 60 * 1000,
  });

  // Merge appointments and pending requests into events
  React.useEffect(() => {
    if (calendarEvents.data?.data) {
      // Ensure data is an array before mapping (backend returns array directly)
      const appointmentsData = Array.isArray(calendarEvents.data.data)
        ? calendarEvents.data.data
        : [];
      const appointmentEvents: CalendarEvent[] =
        appointmentsData.map(createCalendarEvent);
      const pendingEvents: CalendarEvent[] = (
        pendingRequestsQuery.data?.data || []
      ).map(createPendingRequestEvent);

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

  // Deep-link: update localStorage date and calendar view from URL params
  React.useEffect(() => {
    if (deepLinkDate) {
      const parsed = parseISO(deepLinkDate);
      if (isValid(parsed)) {
        setSelectedDate(parsed);
        setCurrentDate(parsed);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Deep-link: open appointment modal once events are loaded
  const lastProcessedAppointmentId = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (
      deepLinkAppointmentId &&
      deepLinkAppointmentId !== lastProcessedAppointmentId.current &&
      events.length > 0
    ) {
      const event = events.find((e) => e.id === deepLinkAppointmentId);
      if (event) {
        lastProcessedAppointmentId.current = deepLinkAppointmentId;
        openModal(
          <DetailsEvents closeModal={closeModal} event={event} />,
          {
            isDismissible: false,
            isKeyboardDismissDisabled: true,
            size: '2xl',
          }
        );
        // Clean URL params to avoid re-opening on navigation
        router.replace(pathname);
      }
    }
  }, [
    deepLinkAppointmentId,
    events,
    openModal,
    closeModal,
    router,
    pathname,
  ]);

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
    async ({ start, end }: { start: Date; end: Date }) => {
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
        // Calculate duration from selected time range
        const durationMins = differenceInMinutes(end, start);

        // Handle vehicle mode - open VehicleBookingWizard
        if (calendarMode === 'vehicle') {
          if (!vehicleId) return;

          openModal(
            <VehicleBookingWizard
              vehicleId={vehicleId}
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
          return;
        }

        // Handle instructor mode - open InstructorBookingWizard
        if (!instructorId) return;

        // Fetch full instructor data including students from API
        // The store only has minimal data for the calendar dropdown
        let fullInstructor: TInstructor | null = null;
        try {
          const response = await instructorApi.fetch(instructorId);
          fullInstructor = response.data as TInstructor;
        } catch (error) {
          console.error('Failed to fetch instructor data:', error);
          showError(t('calendar.errors.requestError'), { title: t('error') });
          return;
        }

        if (!fullInstructor) return;

        // Check if the selected time is within instructor availability
        const availabilityCheck = isWithinAvailability(start, end);

        const openBookingWizard = () => {
          openModal(
            <InstructorBookingWizard
              instructor={fullInstructor!}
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
          const availabilityInfo =
            availabilityCheck.availableFrom && availabilityCheck.availableTill
              ? t('calendar.availability.instructorAvailableFrom', {
                  from: availabilityCheck.availableFrom,
                  till: availabilityCheck.availableTill,
                })
              : t('calendar.availability.instructorNotAvailable');

          showAlert({
            title: t('calendar.availability.outsideTitle'),
            description: (
              <>
                {t('calendar.availability.outsideDescription', {
                  startTime: format(start, 'HH:mm'),
                  endTime: format(end, 'HH:mm'),
                  dayName,
                })}
                <br />
                <br />
                {availabilityInfo}
                <br />
                <br />
                {t('calendar.availability.proceedAnyway')}
              </>
            ),
            actionButton: {
              label: t('calendar.availability.continueAnyway'),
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
      } else {
        showAlert({
          title: t('calendar.errors.invalidTimeRange'),
          description: t('calendar.errors.pastDateDescription', {
            startDate: format(start, 'd MMMM yyyy HH:mm', { locale: de }),
            endDate: format(end, 'd MMMM yyyy HH:mm', { locale: de }),
          }),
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
      vehicleId,
      calendarMode,
      showAlert,
      calendarEvents.refetch,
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
    [openModal, closeModal]
  );

  // Handles updating drive appointment
  const mutateEvent = useMutation({
    mutationKey: ['update-appointment'],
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
            title: t('calendar.errors.notAvailable'),
            description: error.response?.data?.message ?? error.message,
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
        } else {
          openConfirmationModal({
            title: t('calendar.errors.appointmentOverlap'),
            description: t('calendar.errors.appointmentOverlapDescription'),
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
        }
      } else {
        showError(t('calendar.errors.updateError'), { title: t('error') });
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
            title: t('calendar.errors.appointmentOverlap'),
            description: t('calendar.errors.appointmentOverlapDescription'),
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
          return;
        }

        if (isPast(start) || isPast(end)) {
          openConfirmationModal({
            title: t('calendar.errors.pastAppointmentsNotAllowed'),
            description: t('calendar.errors.pastAppointmentDescription'),
            confirmLabel: t('dialogs.buttons.close'),
            confirmColor: 'danger',
            onConfirm: closeModal,
          });
          return;
        }

        if (differenceInMinutes(start, end) % 45 !== 0) {
          openConfirmationModal({
            title: t('calendar.errors.invalidInterval'),
            description: t('calendar.errors.invalidIntervalDescription'),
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
          title: t('calendar.update.confirmTitle'),
          description: t('calendar.update.confirmDescription', {
            startDate: format(start, "d. MMMM yyyy 'um' HH:mm", { locale: de }),
            endDate: format(end, "d. MMMM yyyy 'um' HH:mm", { locale: de }),
          }),
          actionButton: {
            label: t('calendar.update.updateButton'),
            onClick: async () => {
              try {
                // Optimistically update the UI
                await mutateEvent.mutateAsync(data);
              } catch (error) {
                setEvents(prevData);
                return;
              }
            },
            isDisabled: mutateEvent.isPending,
          },
          cancelButton: {
            label: t('dialogs.buttons.cancel'),
            isDisabled: mutateEvent.isPending,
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
        showError(t('calendar.errors.requestError'), { title: t('error') });
      }
    },
    [
      setEvents,
      events,
      mutateEvent,
      canManageBookings,
      showAlert,
      closeModal,
      t,
      openConfirmationModal,
      showError,
    ]
  );

  // Memoize today to avoid creating new Date on every render
  const today = useMemo(() => new Date(), []);

  // Calculate scroll time based on instructor availability
  const scrollToTime = useMemo(() => {
    const viewDate = currentDate || today;
    const dayOfWeek = viewDate.getDay();
    const dayName = dayMap[dayOfWeek];

    // Find availability for the current view day
    const availability = instructorAvailability?.find(
      (a) => a.day.toString().toUpperCase() === dayName
    );

    // Default to user's start hour setting, or use instructor's availability start time
    let scrollHour = startHour;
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
  }, [currentDate, instructorAvailability, today, startHour]);

  const { views, formats } = useMemo(
    () => ({
      views: {
        month: true,
        week: true,
        work_week: true,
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

  // Memoized TimeSlotWrapper with closure over calendar state
  // Note: Type assertion needed as react-big-calendar types don't match actual props passed
  const timeSlotWrapperComponent = useMemo(
    () =>
      (({ children, value }: { children: React.ReactNode; value: Date }) => (
        <TimeSlotWrapper
          value={value}
          calendarMode={calendarMode}
          vehicleId={vehicleId}
          instructorAvailability={instructorAvailability}
        >
          {children}
        </TimeSlotWrapper>
      )) as React.ComponentType<object>,
    [calendarMode, vehicleId, instructorAvailability]
  );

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

  // Custom toolbar component with weekend toggle
  // Note: isSettingsOpen state is lifted to FSCalendar to prevent reset on view change
  const CustomToolbar = ({ label, onNavigate, onView, view }: any) => {
    const handleToggleWeekends = (checked: boolean) => {
      setShowWeekends(checked);
      if (!checked && view === 'week') {
        onView('work_week');
        setSelectedMode('work_week');
      } else if (checked && view === 'work_week') {
        onView('week');
        setSelectedMode('week');
      }
    };

    const handleDefaultViewChange = (newView: string) => {
      setDefaultView(newView as View);
      // Apply immediately
      if (newView === 'week') {
        const actualView = showWeekends ? 'week' : 'work_week';
        onView(actualView);
        setSelectedMode(actualView);
      } else {
        onView(newView);
        setSelectedMode(newView as View);
      }
    };

    // Determine if we're in a "week-like" view (either week or work_week)
    const isWeekView = view === 'week' || view === 'work_week';

    return (
      <div className="rbc-toolbar">
        <span className="rbc-btn-group">
          <button type="button" onClick={() => onNavigate('PREV')}>
            {messages.previous}
          </button>
          <button type="button" onClick={() => onNavigate('TODAY')}>
            {messages.today}
          </button>
          <button type="button" onClick={() => onNavigate('NEXT')}>
            {messages.next}
          </button>
        </span>

        <span className="rbc-toolbar-label">{label}</span>

        <span className="rbc-btn-group">
          <button
            type="button"
            onClick={() => onView('month')}
            className={view === 'month' ? 'rbc-active' : ''}
          >
            {messages.month}
          </button>
          <button
            type="button"
            onClick={() => {
              onView(showWeekends ? 'week' : 'work_week');
            }}
            className={isWeekView ? 'rbc-active' : ''}
          >
            {messages.week}
          </button>
          <button
            type="button"
            onClick={() => onView('day')}
            className={view === 'day' ? 'rbc-active' : ''}
          >
            {messages.day}
          </button>
          <button
            type="button"
            onClick={() => onView('agenda')}
            className={view === 'agenda' ? 'rbc-active' : ''}
          >
            {messages.agenda}
          </button>
        </span>

        {/* Settings menu button */}
        <div className="relative ml-2">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <PiGearSix className="h-4 w-4" />
          </button>

          {isSettingsOpen && (
            <>
              {/* Backdrop */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsSettingsOpen(false)}
              />
              <div className="absolute right-0 top-full z-50 mt-2 w-[340px] overflow-hidden rounded-lg border border-gray-200 bg-gray-0 shadow-xl">
                {/* Header */}
                <div className="border-b border-gray-100 px-5 py-4">
                  <Title
                    as="h5"
                    className="text-base font-semibold text-gray-900"
                  >
                    {t('calendar.settings.title')}
                  </Title>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {t('calendar.settings.description' as any)}
                  </p>
                </div>

                {/* Settings list */}
                <div className="max-h-[400px] divide-y divide-gray-100 overflow-y-auto px-5">
                  {/* Weekend toggle */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiCalendarBlankBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.views.weekends' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {isWeekView
                          ? t('calendar.settings.weekendsDescription' as any)
                          : t('calendar.settings.weekendsOnlyHint')}
                      </p>
                    </div>
                    <Switch
                      color="primary"
                      checked={showWeekends}
                      disabled={!isWeekView}
                      onChange={(e) => handleToggleWeekends(e.target.checked)}
                    />
                  </div>

                  {/* Show cancelled appointments */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiProhibitBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.settings.showCancelled' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('calendar.settings.showCancelledDescription' as any)}
                      </p>
                    </div>
                    <Switch
                      color="primary"
                      checked={showCancelled}
                      onChange={(e) => setShowCancelled(e.target.checked)}
                    />
                  </div>

                  {/* Show pending requests (instructor mode only) */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiEyeBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.settings.showPending' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {calendarMode === 'instructor'
                          ? t('calendar.settings.showPendingDescription' as any)
                          : t('calendar.settings.showPendingOnlyHint' as any)}
                      </p>
                    </div>
                    <Switch
                      color="primary"
                      checked={showPendingRequests}
                      disabled={calendarMode !== 'instructor'}
                      onChange={(e) => setShowPendingRequests(e.target.checked)}
                    />
                  </div>

                  {/* Default view */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiSquaresFourBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.settings.defaultView' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('calendar.settings.defaultViewDescription' as any)}
                      </p>
                    </div>
                    <select
                      value={defaultView}
                      onChange={(e) => handleDefaultViewChange(e.target.value)}
                      className="appearance-none rounded-md border border-gray-200 bg-gray-0 bg-none px-2.5 py-1.5 text-xs font-medium text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option value="week">
                        {t('calendar.views.week' as any)}
                      </option>
                      <option value="day">
                        {t('calendar.views.day' as any)}
                      </option>
                      <option value="month">
                        {t('calendar.views.month' as any)}
                      </option>
                    </select>
                  </div>

                  {/* Start hour */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiClockBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.settings.startHour' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('calendar.settings.startHourDescription' as any)}
                      </p>
                    </div>
                    <select
                      value={startHour}
                      onChange={(e) =>
                        setStartHour(
                          Number(e.target.value) as 6 | 7 | 8 | 9 | 10 | 11 | 12
                        )
                      }
                      className="appearance-none rounded-md border border-gray-200 bg-gray-0 bg-none px-2.5 py-1.5 text-xs font-medium text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      {[6, 7, 8, 9, 10, 11, 12].map((h) => (
                        <option key={h} value={h}>
                          {`${h}:00`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Time slot interval */}
                  <div className="flex items-center gap-3.5 py-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100">
                      <PiHourglassBold className="h-4 w-4 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {t('calendar.settings.timeSlot' as any)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('calendar.settings.timeSlotDescription' as any)}
                      </p>
                    </div>
                    <select
                      value={timeSlotInterval}
                      onChange={(e) =>
                        setTimeSlotInterval(
                          Number(e.target.value) as 15 | 30 | 60
                        )
                      }
                      className="appearance-none rounded-md border border-gray-200 bg-gray-0 bg-none px-2.5 py-1.5 text-xs font-medium text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      {[15, 30, 60].map((m) => (
                        <option key={m} value={m}>
                          {t('calendar.settings.minutes' as any, { count: m })}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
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
            label={t('calendar.loading')}
          />
        </div>
      )}

      <DnDCalendar
        localizer={localizer}
        events={visibleEvents}
        views={views}
        formats={formats}
        defaultView={
          selectedMode === 'work_week' || selectedMode === 'week'
            ? showWeekends
              ? 'week'
              : 'work_week'
            : selectedMode || 'week'
        }
        onView={(view) => {
          setSelectedMode(view);
          // Sync showWeekends state when view changes
          if (view === 'work_week') {
            setShowWeekends(false);
          } else if (view === 'week') {
            setShowWeekends(true);
          }
        }}
        timeslots={60 / timeSlotInterval}
        step={timeSlotInterval}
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
          timeSlotWrapper: timeSlotWrapperComponent,
          event: (props) => (
            <EventItem {...props} event={props.event as CalendarEvent} />
          ),
          toolbar: CustomToolbar,
        }}
        onEventDrop={handleEventChange} // Enable drag-and-drop
        onEventResize={handleEventChange}
        messages={messages}
        onSelecting={onSelecting}
      />
    </div>
  );
}
