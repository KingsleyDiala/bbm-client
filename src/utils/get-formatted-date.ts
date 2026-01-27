import { format, parseISO } from 'date-fns';

export function getFormattedDateString(date: number | string | null | Date) {
  if (!date) return date as string;

  const parsedDate =
    typeof date === 'string'
      ? parseISO(date)
      : typeof date === 'number'
        ? new Date(date)
        : date;

  return format(parsedDate, 'dd-MMM-yyyy');
}

export function getDateRangeStateValues(state: string | null) {
  if (!state) {
    return null;
  }
  return new Date(state);
}

export default function getFormattedDateRangeString(dates: Date[]) {
  const [start, end] = Array.isArray(dates) ? dates : [];
  if (start && end) {
    return `${getFormattedDateString(start)};${getFormattedDateString(end)}`;
  }
  return getFormattedDateString(start);
}
