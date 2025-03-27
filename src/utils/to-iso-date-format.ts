import { format, parseISO, isValid } from 'date-fns';

function toISODateFormat(input: string | Date) {
  if (!input) {
    throw new Error('Input date is required');
  }

  let date;

  // Handle Date object or parse date string
  if (input instanceof Date) {
    date = input;
  } else if (typeof input === 'string') {
    date = parseISO(input);
  } else {
    throw new Error(
      'Invalid date input. Must be a Date object or ISO date string.'
    );
  }

  // Validate the date
  if (!isValid(date)) {
    throw new Error('Invalid date value');
  }

  // Format the date as "yyyy-MM-dd'T'HH:mm:ss'.000Z'"
  return format(date, "yyyy-MM-dd'T'HH:mm:ss'.000Z'");
}

export default toISODateFormat;
