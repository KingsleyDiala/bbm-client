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
  return (
    <div
      className={`flex h-full w-full flex-col justify-start rounded-md p-3 ${
        props.event.status === TrainingAppointmentStatus.CANCELLED ||
        props.event.status === TrainingAppointmentStatus.COMPLETED ||
        (props.event.status === TrainingAppointmentStatus.PASSED
          ? '!bg-gray-500 line-through'
          : '')
      } ${
        props.event.status === TrainingAppointmentStatus.COMPLETED
          ? 'bg-green-600'
          : (props.event.type && eventColors[props.event.type]) || 'bg-primary'
      }`}
    >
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
