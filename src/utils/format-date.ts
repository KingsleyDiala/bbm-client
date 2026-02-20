import { format, parseISO, isValid } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';
import { de } from 'date-fns/locale';

const TIMEZONE = 'Europe/Berlin';

/**
 * Format a date with German locale and Europe/Berlin timezone
 *
 * Note: date-fns format tokens differ from dayjs:
 * - dd = day of month (01-31)
 * - MMMM = full month name
 * - yyyy = 4-digit year
 * - MMM = abbreviated month name
 */
export function formatDate(
  date?: Date | string | null,
  formatStr: string = 'dd. MMMM yyyy'
): string {
  if (!date) return '';

  const parsedDate = typeof date === 'string' ? parseISO(date) : new Date(date);

  if (!isValid(parsedDate)) return '';

  const zonedDate = toZonedTime(parsedDate, TIMEZONE);

  return format(zonedDate, formatStr, { locale: de });
}
