import { CalendarEvent } from '@/types';
import React, { useMemo } from 'react';
import { eventColors } from '../constants';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';
import { useLocale, useTranslations } from 'next-intl';
import { translateAppointmentType } from '../utils/translate-appointment-type';

interface EventItemProps {
  event: CalendarEvent;
}

const EventItem: React.FC<EventItemProps> = (props) => {
  const locale = useLocale();
  const t = useTranslations('common');
  const tCalendar = useTranslations('common.calendar');

  const isPending = props.event.isPendingRequest;

  // Get date-fns locale based on current locale
  const dateLocale = useMemo(() => (locale === 'de' ? de : enUS), [locale]);

  // Translate the event title (appointment type)
  const translatedTitle = useMemo(() => {
    return translateAppointmentType(props.event.title, t);
  }, [props.event.title, t]);

  // Get the pending request initiator label
  const pendingRequestLabel = useMemo(() => {
    if (!isPending) return '';
    switch (props.event.initiatedBy) {
      case 'STUDENT':
        return tCalendar('pendingRequest.studentRequest');
      case 'ADMIN':
        return tCalendar('pendingRequest.adminRequest');
      case 'INSTRUCTOR':
        return tCalendar('pendingRequest.instructorOffer');
      default:
        return tCalendar('pendingRequest.request');
    }
  }, [isPending, props.event.initiatedBy, tCalendar]);

  // Format time based on locale
  const formatTime = (date: Date) => {
    if (locale === 'de') {
      return format(date, "HH:mm 'Uhr'", { locale: dateLocale });
    }
    // English format
    return format(date, 'h:mm a', { locale: dateLocale });
  };

  // Get background color based on event type
  const getBackgroundColor = () => {
    if (isPending) {
      return 'bg-amber-500';
    }
    if (props.event.status === TrainingAppointmentStatus.COMPLETED) {
      return 'bg-green-600';
    }
    return (props.event.type && eventColors[props.event.type]) || 'bg-primary';
  };

  // Check if event is cancelled
  const isCancelled =
    props.event.status === TrainingAppointmentStatus.CANCELLED;

  // Get status classes (cancelled, completed, passed)
  const getStatusClasses = () => {
    // Cancelled events get distinct overlay styling
    if (isCancelled) {
      return 'opacity-60 border-2 border-dashed border-red-400 !bg-gray-400';
    }
    if (
      props.event.status === TrainingAppointmentStatus.COMPLETED ||
      props.event.status === TrainingAppointmentStatus.PASSED
    ) {
      return '!bg-gray-500 line-through';
    }
    return '';
  };

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col justify-start rounded-md p-3',
        getBackgroundColor(),
        getStatusClasses(),
        // Add striped pattern for pending requests
        isPending &&
          'relative overflow-hidden border-2 border-dashed border-amber-700'
      )}
      style={
        isPending
          ? {
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(0, 0, 0, 0.1) 8px, rgba(0, 0, 0, 0.1) 16px)',
            }
          : undefined
      }
    >
      {/* Pending request indicator */}
      {isPending && (
        <span className="mb-1 inline-block self-start rounded bg-amber-700/50 px-1.5 py-0.5 text-[10px] font-medium text-gray-0">
          {pendingRequestLabel}
        </span>
      )}
      {/* Cancelled indicator */}
      {isCancelled && (
        <span className="mb-1 inline-block self-start rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-gray-0">
          {t('appointments.statusCancelled' as any)}
        </span>
      )}
      <p
        className={cn(
          'text-sm font-semibold text-gray-50 dark:text-gray-900',
          isCancelled && 'line-through'
        )}
      >
        {translatedTitle}
      </p>
      {props.event.start && props.event.end && (
        <p
          className={cn(
            "text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900"
          )}
        >{`${formatTime(props.event.start)} - ${formatTime(
          props.event.end
        )}`}</p>
      )}
      {props.event.participants && (
        <p
          className={cn(
            "text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900"
          )}
        >
          {props.event.participants?.join(', ')}
        </p>
      )}
      {props.event.vehicles && (
        <p
          className={cn(
            "text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900"
          )}
        >
          {props.event.vehicles?.join(', ')}
        </p>
      )}
    </div>
  );
};

export default EventItem;
