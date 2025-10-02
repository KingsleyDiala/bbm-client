'use client';

import { Title, Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { PiTriangle, PiCheckBold } from 'react-icons/pi';

const statusColors: {
  [key: string]: string;
} = {
  success: 'text-green-600 dark:text-green-400',
  pending: 'text-orange-600 dark:text-orange-400',
  canceled: 'text-red-600 dark:text-red-400',
};

export default function TimelineComponent({
  data,
  className,
  order = 'asc',
}: {
  data: object[];
  className?: string;
  order?: 'asc' | 'desc';
}) {
  return (
    <div className={cn('relative @container', className)}>
      {data.map((timeline: any, index: number) => (
        <div className="flex items-center" key={`timeline-${index}`}>
          <div className="hidden w-[147px] flex-shrink-0 @lg:block">
            <Text as="span" className="pe-5 text-gray-500 @2xl:pe-10">
              {timeline.date}
            </Text>
          </div>
          <div
            className={cn(
              'relative flex-grow border-s border-gray-200 py-5 ps-10 before:absolute before:-left-[3px] before:-top-[3px] before:h-1.5 before:w-1.5 before:rounded-full before:bg-gray-200 dark:border-gray-700 dark:before:bg-gray-900 rtl:before:-right-[3px]',
              index !== 0 && 'before:hidden',
              index === data.length - 1 &&
                'before:-bottom-[3px] before:top-auto before:block'
            )}
          >
            <span
              className={cn(
                'absolute -left-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full rtl:-right-3',
                index === 0
                  ? 'border border-success bg-gray-0 dark:bg-gray-50'
                  : 'bg-gray-0 dark:bg-gray-50'
              )}
            >
              {timeline.icon ? (
                timeline.icon
              ) : index === 0 ? (
                <PiCheckBold className="h-4 w-4 text-green-600 dark:text-green-400" />
              ) : order === 'desc' ? (
                <PiTriangle className="h-5 w-5 rotate-180" />
              ) : (
                <PiTriangle className="h-5 w-5" />
              )}
            </span>
            <Title
              as="h3"
              className={cn(
                'mb-3 flex items-center text-base font-semibold',
                timeline.status
                  ? statusColors[timeline.status]
                  : 'text-gray-900'
              )}
            >
              {timeline.title}
            </Title>
            <div className="relative -ms-10">
              <div className="ps-10">
                <Text className=" text-sm font-normal leading-loose text-gray-500">
                  {timeline.text}
                  <Text as="span" className="block font-medium text-gray-700">
                    {timeline.hightlightedText}
                  </Text>{' '}
                  {`${timeline.date} ${timeline.time}`}
                </Text>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
