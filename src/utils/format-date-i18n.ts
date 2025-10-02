import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import de from 'dayjs/locale/de';
import en from 'dayjs/locale/en';
import localizedFormat from 'dayjs/plugin/localizedFormat';

// Use the plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);

// Register locales
dayjs.locale('en', en);
dayjs.locale('de', de);

export function formatDateWithLocale(
  date?: Date | string,
  format?: string,
  locale: 'en' | 'de' = 'de'
): string {
  if (!date) return '';
  const newDate = new Date(date);
  return dayjs(newDate)
    .locale(locale)
    .tz('Europe/Berlin', true)
    .utc()
    .local()
    .format(format);
}

// Keep the original function for backward compatibility
export function formatDate(
  date?: Date | string,
  format: string = 'DD. MMMM YYYY'
): string {
  return formatDateWithLocale(date, format, 'de');
}
