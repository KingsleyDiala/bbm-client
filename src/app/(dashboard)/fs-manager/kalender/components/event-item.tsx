import { CalendarEvent } from '@/types';
import React from 'react';
import { eventColors } from '../constants';
import dayjs from 'dayjs';

interface EventItemProps {
  event: CalendarEvent;
}

const EventItem: React.FC<EventItemProps> = (props) => {
  return (
    <div
      className={`flex h-full w-full flex-col justify-start rounded-md p-3 ${
        (props.event.type && eventColors[props.event.type]) || 'bg-primary'
      }`}
    >
      <p className="text-sm font-semibold text-gray-50 dark:text-gray-900">
        {props.event.title}
      </p>
      {props.event.start && props.event.end && (
        <p className="text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900">{`${dayjs(
          new Date(props.event.start),
          {
            locale: 'de',
          }
        ).format('HH:mm')} - ${dayjs(new Date(props.event.end), {
          locale: 'de',
        }).format('HH:mm')} Uhr`}</p>
      )}
      {props.event.participants && (
        <p className="text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900">
          {props.event.participants?.join(', ')}
        </p>
      )}
      {props.event.vehicles && (
        <p className="text-xs text-gray-50 before:mr-1 before:content-['•'] dark:text-gray-900">
          {props.event.vehicles?.join(', ')}
        </p>
      )}
    </div>
  );
};

export default EventItem;
