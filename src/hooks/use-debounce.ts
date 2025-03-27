import { useState, useEffect } from 'react';

/**
 * Debounces a value, updating it only after the specified delay.
 *
 * @param value - The value to debounce.
 * @param delay - The debounce delay in milliseconds (default: 500ms).
 * @returns The debounced value.
 */
export const useDebounce = <T>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);

    return () => {
      clearTimeout(handler); // Clear the timeout on value or delay change.
    };
  }, [value, delay]);

  return debouncedValue;
};
