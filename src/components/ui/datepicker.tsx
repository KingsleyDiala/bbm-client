import React, { SyntheticEvent, useState, useMemo } from 'react';
import { cn, Input, InputProps } from 'rizzui';
import { PiCalendarBlank, PiCaretDownBold } from 'react-icons/pi';
import ReactDatePicker, {
  type ReactDatePickerProps,
  registerLocale,
} from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { de, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';

// Register locales for react-datepicker
registerLocale('de', de);
registerLocale('en', enUS);

const calendarContainerClasses = {
  base: '[&.react-datepicker]:shadow-lg [&.react-datepicker]:border-gray-100 [&.react-datepicker]:rounded-md',
  monthContainer: {
    padding: '[&.react-datepicker>div]:pt-5 [&.react-datepicker>div]:pb-3',
  },
};

// High z-index for the popper to appear above modals and other overlays
const popperClasses = 'z-[9999]';

const prevNextButtonClasses = {
  base: '[&.react-datepicker>button]:items-baseline [&.react-datepicker>button]:top-7',
  border:
    '[&.react-datepicker>button]:border [&.react-datepicker>button]:border-solid [&.react-datepicker>button]:border-gray-300 [&.react-datepicker>button]:rounded-md',
  size: '[&.react-datepicker>button]:h-[22px] [&.react-datepicker>button]:w-[22px]',
  children: {
    position: '[&.react-datepicker>button>span]:top-0',
    border:
      '[&.react-datepicker>button>span]:before:border-t-[1.5px] [&.react-datepicker>button>span]:before:border-r-[1.5px] [&.react-datepicker>button>span]:before:border-gray-400',
    size: '[&.react-datepicker>button>span]:before:h-[7px] [&.react-datepicker>button>span]:before:w-[7px]',
  },
};

const timeOnlyClasses = {
  base: '[&.react-datepicker--time-only>div]:pr-0 [&.react-datepicker--time-only>div]:w-28',
};

export interface DatePickerProps<selectsRange extends boolean | undefined>
  extends Omit<ReactDatePickerProps, 'selectsRange' | 'onChange'> {
  /** Pass function in onChange prop to handle selecting value */
  onChange(
    date: selectsRange extends false | undefined
      ? Date | null
      : [Date | null, Date | null],
    event: React.SyntheticEvent<any> | undefined
  ): void;
  /** Whether range selecting is enabled */
  selectsRange?: selectsRange;
  /** Pass input props to style input */
  inputProps?: InputProps;
  error?: string;
  label?: React.ReactNode;
  helperText?: string;
}

export const DatePicker = ({
  customInput,
  showPopperArrow = false,
  dateFormat = 'd MMMM yyyy',
  selectsRange = false,
  onCalendarOpen,
  onCalendarClose,
  inputProps,
  calendarClassName,
  error,
  label,
  helperText,
  onChange,
  locale: localeProp,
  ...props
}: DatePickerProps<boolean>) => {
  const appLocale = useLocale();
  const [isCalenderOpen, setIsCalenderOpen] = useState(false);
  const handleCalenderOpen = () => setIsCalenderOpen(true);
  const handleCalenderClose = () => setIsCalenderOpen(false);

  // Use the registered locale string (not the object) to avoid "locale object not found" error
  const datePickerLocale = useMemo(() => {
    if (localeProp) return localeProp;
    return appLocale === 'de' ? 'de' : 'en';
  }, [appLocale, localeProp]);

  const handleChange = (
    date: Date | [Date | null, Date | null] | null,
    event: SyntheticEvent<any, Event> | undefined
  ) => {
    if (Array.isArray(date)) {
      // Handle range selection
      const [start, end] = date;
      onChange([start, end], event);
    } else {
      // Handle single date selection
      onChange(date, event);
    }
  };

  return (
    <div
      className={cn(
        'flex [&_.react-datepicker-wrapper]:flex [&_.react-datepicker-wrapper]:w-full '
      )}
    >
      <ReactDatePicker
        customInput={
          customInput || (
            <Input
              color="primary"
              label={label}
              error={error}
              helperText={helperText}
              helperClassName="text-warning"
              prefix={
                <PiCalendarBlank className={cn('h-5 w-5 text-gray-500')} />
              }
              inputClassName={cn(
                'hover:border-primary focus:border-primary',
                isCalenderOpen && '!ring-primary !border-primary'
              )}
              readOnly={true}
              suffix={
                <PiCaretDownBold
                  className={cn(
                    'h-4 w-4 text-gray-500 transition',
                    isCalenderOpen && 'rotate-180'
                  )}
                />
              }
              {...inputProps}
            />
          )
        }
        locale={datePickerLocale}
        showPopperArrow={showPopperArrow}
        dateFormat={dateFormat}
        {...(selectsRange && { selectsRange })}
        onCalendarOpen={onCalendarOpen || handleCalenderOpen}
        onCalendarClose={onCalendarClose || handleCalenderClose}
        calendarClassName={cn(
          calendarContainerClasses.base,
          calendarContainerClasses.monthContainer.padding,
          prevNextButtonClasses.base,
          prevNextButtonClasses.border,
          prevNextButtonClasses.size,
          prevNextButtonClasses.children.position,
          prevNextButtonClasses.children.border,
          prevNextButtonClasses.children.size,
          timeOnlyClasses.base,
          calendarClassName
        )}
        popperClassName={popperClasses}
        {...props}
        onChange={handleChange}
        onBlur={props.onBlur}
      />
    </div>
  );
};
