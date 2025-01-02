import { useCallback } from 'react';

interface UseTimeFormatOptions {
  locale?: string;
  hour12?: boolean;
}

/**
 * Hook to format time with a reusable function.
 * @param defaultOptions - Default options for locale and 12-hour or 24-hour format.
 * @returns A function to format time, allowing for runtime arguments.
 */
const useTimeFormat = (
  defaultOptions: UseTimeFormatOptions = { locale: 'de-DE', hour12: false }
) => {
  const formatTime = useCallback(
    (date: Date | null, options: UseTimeFormatOptions = {}) => {
      if (!date) return '';

      const { locale = defaultOptions.locale, hour12 = defaultOptions.hour12 } =
        options;

      const formatter = new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12,
      });

      return formatter.format(date);
    },
    [defaultOptions]
  );

  return formatTime;
};

export default useTimeFormat;
