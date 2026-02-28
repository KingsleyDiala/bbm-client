import React, { useMemo } from 'react';
import { DatePicker as HeroUIDatePicker } from '@heroui/react';
import type { DatePickerProps as BaseHeroUIDatePickerProps } from '@heroui/react';
import {
  DateValue,
  getLocalTimeZone,
  parseAbsoluteToLocal,
  CalendarDate,
} from '@internationalized/date';
import { MdOutlineCalendarMonth } from 'react-icons/md';

export interface HeroUIDatePickerProps
  extends Omit<
    BaseHeroUIDatePickerProps,
    'value' | 'onChange' | 'maxValue' | 'minValue'
  > {
  'aria-label'?: string;
  /** The selected date */
  value?: Date | null;
  /** Called when the date changes */
  onChange?: (date: Date | null) => void;
  /** Error message to display */
  errorMessage?: string;
  /** Maximum selectable date */
  maxDate?: Date;
  /** Minimum selectable date */
  minDate?: Date;
}

export default function HeroUIDatepicker({
  value,
  onChange,
  errorMessage,
  variant = 'bordered',
  granularity = 'day',
  hideTimeZone = true,
  labelPlacement = 'outside',
  classNames,
  className,
  'aria-label': ariaLabel,
  label,
  maxDate,
  minDate,
  ...props
}: HeroUIDatePickerProps) {
  // Convert JS Date to DateValue
  const dateValue = useMemo((): DateValue | null => {
    if (!value) return null;
    try {
      if (granularity === 'day') {
        // Use CalendarDate (no timezone) to avoid UTC shift issues
        return new CalendarDate(
          value.getFullYear(),
          value.getMonth() + 1,
          value.getDate()
        );
      }
      // For time-inclusive granularities, use timezone-aware parsing
      return parseAbsoluteToLocal((value as Date).toISOString());
    } catch {
      return null;
    }
  }, [value, granularity]);

  // Convert maxDate to CalendarDate
  const maxDateValue = useMemo((): DateValue | undefined => {
    if (!maxDate) return undefined;
    return new CalendarDate(
      maxDate.getFullYear(),
      maxDate.getMonth() + 1,
      maxDate.getDate()
    );
  }, [maxDate]);

  // Convert minDate to CalendarDate
  const minDateValue = useMemo((): DateValue | undefined => {
    if (!minDate) return undefined;
    return new CalendarDate(
      minDate.getFullYear(),
      minDate.getMonth() + 1,
      minDate.getDate()
    );
  }, [minDate]);

  // Handle date change
  const handleChange = (newValue: DateValue | null) => {
    if (!newValue) {
      onChange?.(null);
      return;
    }
    try {
      const jsDate = newValue.toDate(getLocalTimeZone());
      onChange?.(jsDate);
    } catch {
      onChange?.(null);
    }
  };

  return (
    <HeroUIDatePicker
      color="primary"
      showMonthAndYearPickers
      selectorIcon={<MdOutlineCalendarMonth />}
      granularity={granularity}
      hideTimeZone={hideTimeZone}
      label={label}
      aria-label={
        ariaLabel || (typeof label === 'string' ? label : 'Date Calendar')
      }
      className={`m-0 border-none bg-opacity-0 p-0 outline-none ${className}`}
      classNames={{
        base: `text-gray-600 ${classNames?.base || ''}`,
        label: `!text-gray-600 opacity-60 ${classNames?.label || ''}`,
        innerWrapper: '',
        calendar: 'border-1 border-gray-200',
        input: `${
          errorMessage
            ? '!border-red-600 hover:!border-red-600 focus:!border-red-600 focus:!ring-red-600'
            : ''
        } ml-0 pl-0 border-none outline-none focus:ring-0 focus:border-none focus:outline-none h-full text-gray-1000 ${
          classNames?.input || ''
        }`,
        inputWrapper: `h-10 rounded-md ease-in-out ${
          errorMessage
            ? 'border-red-600 border-1 hover:border-red-600'
            : 'hover:border-[1.5px] hover:border-gray-900 border-1 border-gray-300'
        } ${classNames?.inputWrapper || ''}`,
        errorMessage: `text-red-600 ${classNames?.errorMessage || ''}`,
      }}
      variant={variant}
      errorMessage={errorMessage}
      labelPlacement={labelPlacement}
      value={dateValue}
      onChange={handleChange}
      maxValue={maxDateValue as any}
      minValue={minDateValue as any}
      popoverProps={{
        classNames: {
          content: 'z-[9999]',
        },
      }}
      {...props}
    />
  );
}
