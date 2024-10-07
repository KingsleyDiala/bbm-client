import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import de from 'dayjs/locale/de';
import localizedFormat from 'dayjs/plugin/localizedFormat';

// Use the plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);
dayjs.locale(de);

export function formatDate(
  date?: Date | string,
  format: string = 'DD. MMMM YYYY'
): string {
  if (!date) return '';
  const newDate = new Date(date);
  return dayjs(newDate)
    .locale('de')
    .tz('Europe/Berlin', true)
    .utc()
    .local()
    .format(format);
}
