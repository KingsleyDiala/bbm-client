import React, { useMemo } from 'react';
import { DateRangePicker as DatePicker } from '@nextui-org/react';
import type { DateRangePickerProps } from '@nextui-org/react';
import {
  DateValue,
  getLocalTimeZone,
  parseAbsoluteToLocal,
} from '@internationalized/date';
import { RangeValue } from '@react-types/shared';
import { MdOutlineCalendarMonth } from 'react-icons/md';

interface IDateRangePicker extends DateRangePickerProps {}
export default function DateRangePicker({
  value,
  errorMessage,
  variant = 'bordered',
  granularity = 'day',
  labelPlacement = 'outside',
  ...props
}: IDateRangePicker) {
  const date: RangeValue<DateValue> | undefined | null = useMemo(() => {
    const startDate = value?.start
      ? parseAbsoluteToLocal(
          new Date(value.start.toDate(getLocalTimeZone())).toISOString()
        )
      : parseAbsoluteToLocal(new Date().toISOString());

    const endDate = value?.end
      ? parseAbsoluteToLocal(
          new Date(value.end.toDate(getLocalTimeZone())).toISOString()
        )
      : parseAbsoluteToLocal(new Date().toISOString()); // Use current date if end is undefined

    return startDate && endDate
      ? { start: startDate, end: endDate }
      : undefined;
  }, [value]);

  return (
    <div className="flex w-fit max-w-xl flex-col items-start gap-4">
      <DatePicker
        showMonthAndYearPickers
        selectorIcon={<MdOutlineCalendarMonth />}
        granularity={granularity}
        className="m-0 border-none bg-opacity-0 p-0 outline-none dark:bg-opacity-0 "
        classNames={{
          base: 'text-gray-600',
          label: '!text-gray-600 dark:opacity-60',
          input: `${
            errorMessage &&
            '!border-red-600 hover:!border-red-600 focus:!border-red-600 focus:!ring-red-600'
          } ml-0 pl-0 border-none outline-none focus:ring-0 focus:border-none focus:outline-none h-full text-gray-1000`,
          inputWrapper: `h-9 rounded-md ${
            errorMessage
              ? 'dark:border-red-600 border-red-600 border-1 dark:hover:border-red-600 hover:border-red-600'
              : 'hover:border-[1.5px] hover:border-gray-900 border-1 dark:border-1 dark:border-gray-300'
          }`,
          errorMessage: 'text-red-600 dark:text-red-600',
        }}
        {...props}
        variant={variant}
        errorMessage={errorMessage}
        labelPlacement={labelPlacement}
        value={date}
      />
    </div>
  );
}
