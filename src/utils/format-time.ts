/**
 * Converts a Date object or a time string to a formatted time string (HH:mm).
 * If the input is a Date, it extracts the time.
 * If the input is a string in the format HH:mm:ss, it removes the seconds.
 *
 * @param input - The Date object or time string to format.
 * @returns A string in 'HH:mm' format.
 */
export function formatTime(input: Date | string): string {
  if (input instanceof Date) {
    // Extract time from Date object and exclude seconds
    return input.toISOString().split('T')[1].split(':').slice(0, 2).join(':');
  } else if (typeof input === 'string' && /^\d{2}:\d{2}:\d{2}$/.test(input)) {
    // Process string in HH:mm:ss format to exclude seconds
    return input.split(':').slice(0, 2).join(':');
  } else {
    throw new Error(
      'Invalid input: Expected a Date object or a string in HH:mm:ss format'
    );
  }
}
