/**
 * Converts a Date object to a formatted time string (HH:mm:ss).
 * @param date - The Date object to extract the time from.
 * @returns A string in 'HH:mm:ss' format.
 */
export function formatTime(date: Date): string {
  return date.toISOString().split('T')[1].split('.')[0];
}
