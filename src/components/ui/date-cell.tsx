import cn from '@/utils/class-names';
import { formatDateWithLocale } from '@/utils/format-date-i18n';
import { useCommonTranslation } from '@/hooks/use-translation';

interface DateCellProps {
  date: Date;
  className?: string;
  dateFormat?: string;
  dateClassName?: string;
  timeFormat?: string;
  timeClassName?: string;
  hideTime?: boolean;
  hideDate?: boolean;
}

export default function DateCell({
  date,
  className,
  timeClassName,
  dateClassName,
  dateFormat,
  timeFormat,
  hideDate,
  hideTime,
}: DateCellProps) {
  const { locale } = useCommonTranslation();

  // Use locale-specific default formats if not provided
  const defaultDateFormat =
    dateFormat || (locale === 'de' ? 'DD. MMMM YYYY' : 'MMMM D, YYYY');
  const defaultTimeFormat =
    timeFormat || (locale === 'de' ? 'HH:mm' : 'h:mm A');
  const timeSuffix = locale === 'de' ? ' Uhr' : '';

  return (
    <div className={cn(className, 'grid gap-1')}>
      {!hideDate && (
        <time
          dateTime={formatDateWithLocale(date, 'YYYY-MM-DD', locale)}
          className={cn('font-medium text-gray-700', dateClassName)}
        >
          {formatDateWithLocale(date, defaultDateFormat, locale)}
        </time>
      )}
      {!hideTime && (
        <time
          dateTime={formatDateWithLocale(date, 'HH:mm:ss', locale)}
          className={cn('text-[13px] text-gray-500', timeClassName)}
        >
          {formatDateWithLocale(date, defaultTimeFormat, locale)}
          {timeSuffix}
        </time>
      )}
    </div>
  );
}
