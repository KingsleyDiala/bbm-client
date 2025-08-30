import React from 'react';
import { Calendar, DateValue } from '@heroui/react';
import { getLocalTimeZone, fromDate, isWeekend } from '@internationalized/date';
import cn from '@/utils/class-names';
import { I18nProvider } from '@react-aria/i18n';
import { useLocale } from '@react-aria/i18n';
import { IInstructorAvailableDays } from '@/data/api/fs-manager/instructor-api';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';

interface DriveBookingCalendarProps {
  availableDays: IInstructorAvailableDays[];
  value?: Date | null;
  onChange?: (value: Date | null) => void | null;
  errorMessage?: string;
  instructor_id: string;
}

const DriveBookingCalendar: React.FC<DriveBookingCalendarProps> = (props) => {
  const { locale } = useCommonTranslation();
  const { t: formsT } = useFormsTranslation();
  const [value, setValue] = React.useState<any | null>(
    props.value ? fromDate(props.value, getLocalTimeZone()) : null
  );
  const { locale: ariaLocale } = useLocale();

  // Create dynamic locale objects based on current locale
  const currentIntlLocale = React.useMemo(() => {
    return new Intl.Locale(locale === 'de' ? 'de' : 'en', {
      region: locale === 'de' ? 'DE' : 'US',
      hourCycle: 'h23',
      calendar: 'gregory',
    });
  }, [locale]);

  const currentDateFnsLocale = React.useMemo(() => {
    return locale === 'de' ? de : enUS;
  }, [locale]);

  const calendarLang = React.useMemo(() => {
    return locale === 'de' ? 'de-DE' : 'en-US';
  }, [locale]);

  const isDateUnavailable = React.useCallback(
    (date: DateValue) => {
      if (props.availableDays.length) {
        const slotDay = format(date.toDate(getLocalTimeZone()), 'EEEE', {
          locale: currentDateFnsLocale,
        });

        return props.availableDays.some(
          (slot) =>
            slot.day.toString().toLowerCase() ===
              slotDay.toString().toLowerCase() && !slot.is_available
        );
      } else return isWeekend(date as any, ariaLocale); // Defaults to standard if no days available
    },
    [props.availableDays, currentDateFnsLocale, ariaLocale]
  );

  React.useEffect(() => {
    if (props.value) {
      const newValue = fromDate(props.value, getLocalTimeZone());
      if (!value || value?.compare(newValue) !== 0) {
        setValue(newValue);
      }
    } else if (value !== null) {
      setValue(null);
    }
  }, [props.value]);

  React.useEffect(() => {
    if (value) {
      const newDate = value?.toDate(getLocalTimeZone());
      if (props.value?.getTime() !== newDate.getTime()) {
        props.onChange?.(newDate);
      }
    } else if (props.value !== null) {
      props.onChange?.(null);
    }
  }, [value]);

  return (
    <I18nProvider locale={currentIntlLocale.toString()}>
      <Calendar
        lang={calendarLang}
        aria-label="Date"
        isDateUnavailable={isDateUnavailable}
        showMonthAndYearPickers
        value={value}
        weekdayStyle="short"
        onChange={setValue}
        errorMessage={
          props.errorMessage ?? formsT('validation.selectedDateUnavailable')
        }
        classNames={{
          base: cn(
            'relative w-[calc(100%)] block overflow-y-hidden dark:bg-gray-100 rounded-sm !max-w-[calc(100%)] bg-transparent h-[calc(100%)] m-0 shadow-none'
          ),
          headerWrapper: cn('bg-gray-200 w-[calc(100%)] max-w-[calc(100%)]'),
          gridHeader: cn(
            'bg-gray-200 w-[calc(100%)] max-w-[calc(100%)] shadow-none'
          ),
          gridWrapper: cn('w-[calc(100%)] max-w-[calc(100%)]'),
          grid: cn('w-[calc(100%)] max-w-[calc(100%)]'),
          content: cn('w-[calc(100%)] max-w-[calc(100%)]'),
          gridBody: cn('w-[calc(100%)] max-w-[calc(100%)]'),
          gridHeaderCell: cn('w-[calc(100%)] text-gray-600 font-[700]'),
          cellButton: ['w-10 h-10 rounded-lg '],
          prevButton: ['w-10 h-10 rounded-lg'],
          nextButton: ['w-10 h-10 rounded-lg'],
          gridBodyRow: cn(
            'w-[calc(100%)] justify-between px-5 flex items-center max-w-[calc(100%)]'
          ),
          pickerWrapper: cn('h-[220px] dark:bg-gray-100 shadow-none'),
          errorMessage:
            'text-red-600 dark:text-red-600 max-w-[calc(100%)] w-[calc(100%)]',
        }}
      />
    </I18nProvider>
  );
};

export default DriveBookingCalendar;
