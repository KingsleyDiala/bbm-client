'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export const useAddQuery = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  /**
   * Add or replace query parameters in the URL.
   *
   * @param {string} key - The query key to add or update.
   * @param {string} value - The query value to set for the key.
   * @param {object} options - Additional options.
   * @param {boolean} options.replaceAll - Whether to replace all queries or append to existing ones (default: false).
   */
  const addQuery = (
    key: string,
    value: string,
    options = { replaceAll: false }
  ) => {
    const currentParams = options.replaceAll
      ? new URLSearchParams() // Start fresh if replacing all
      : new URLSearchParams(searchParams?.toString() || ''); // Keep existing queries if appending

    currentParams.set(key, value); // Add or update the query parameter

    router.push(`?${currentParams.toString()}`); // Navigate to the updated URL
  };

  return { addQuery };
};
