/**
 * Converts a Date object or a time string to a formatted time string (HH:mm).
 * If the input is a Date, it extracts the time.
 * If the input is a string in the format HH:mm, it uses the time directly.
 *
 * @param input - The Date object or time string to format.
 * @returns A string in 'HH:mm' format.
 */
export function formatTime(input: Date | string): {
  timeString: string;
  timeDate: Date;
} {
  let timeString: string;
  let timeDate: Date;

  if (input instanceof Date) {
    // Extract time from Date object and exclude seconds
    timeString = input
      .toISOString()
      .split('T')[1]
      .split(':')
      .slice(0, 2)
      .join(':');
  } else if (typeof input === 'string' && /^\d{2}:\d{2}$/.test(input)) {
    // Process string in HH:mm format
    timeString = input;
  } else {
    throw new Error(
      'Invalid input: Expected a Date object or a string in HH:mm format'
    );
  }

  // Create a Date object with the current date and the extracted time
  const [hours, minutes] = timeString.split(':').map(Number);
  timeDate = new Date();
  timeDate.setHours(hours, minutes, 0, 0);

  return { timeString, timeDate };
}
