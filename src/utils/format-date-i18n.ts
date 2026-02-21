import { format, parseISO, isValid } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { de, enUS } from 'date-fns/locale';

const TIMEZONE = 'Europe/Berlin';

const locales = {
  de: de,
  en: enUS,
};

/**
 * Format a date with specified locale and Europe/Berlin timezone
 *
 * Note: date-fns format tokens differ from dayjs:
 * - dd = day of month (01-31)
 * - MMMM = full month name
 * - yyyy = 4-digit year
 * - MMM = abbreviated month name
 */
export function formatDateWithLocale(
  date?: Date | string | null,
  formatStr?: string,
  locale: 'en' | 'de' = 'de'
): string {
  if (!date) return '';

  const parsedDate = typeof date === 'string' ? parseISO(date) : new Date(date);
  if (!isValid(parsedDate)) return '';

  const zonedDate = toZonedTime(parsedDate, TIMEZONE);

  return format(zonedDate, formatStr || 'PPP', { locale: locales[locale] });
}

// Keep the original function for backward compatibility
export function formatDate(
  date?: Date | string,
  formatStr: string = 'dd. MMMM yyyy'
): string {
  return formatDateWithLocale(date, formatStr, 'de');
}
