import { CalendarEvent } from '@/types';
import React from 'react';
import { eventColors } from '../constants';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { TrainingAppointmentStatus } from 'store/fs-manager/types';

interface EventItemProps {
  event: CalendarEvent;
}

const EventItem: React.FC<EventItemProps> = (props) => {
  const isPending = props.event.isPendingRequest;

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

  // Get status classes (cancelled, completed, passed)
  const getStatusClasses = () => {
    if (
      props.event.status === TrainingAppointmentStatus.CANCELLED ||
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
        isPending && 'relative overflow-hidden border-2 border-dashed border-amber-700'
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
          {props.event.initiatedBy === 'STUDENT'
            ? 'Schüleranfrage'
            : props.event.initiatedBy === 'ADMIN'
              ? 'Admin-Anfrage'
              : 'Fahrlehrer-Angebot'}
        </span>
      )}
      <p
        className={cn('text-sm font-semibold text-gray-50 dark:text-gray-900')}
      >
        {props.event.title}
      </p>
      {props.event.start && props.event.end && (
        <p
          className={cn(
            "text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900"
          )}
        >{`${format(props.event.start, "HH:mm 'Uhr'", {
          locale: de,
        })} - ${format(props.event.end, "HH:mm 'Uhr'", { locale: de })}`}</p>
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
