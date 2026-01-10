import { QUERY_KEYS } from '@/config/query-config';
import { useQuery } from '@tanstack/react-query';

/**
 * Fetches data from the OpenPLZ FullTextSearch endpoint using fetch.
 *
 * @param searchTerm - The debounced search term to query for.
 * @param page - The current page number for pagination (default: 1).
 * @param pageSize - The number of results per page (default: 10).
 * @returns Query object containing API data, loading, and error states.
 */
const useFullTextSearch = (
  searchTerm: string,
  page: number = 1,
  pageSize: number = 10
) => {
  const fetchResults = async () => {
    if (!searchTerm.trim()) return []; // Return empty results if searchTerm is empty

    const encodedSearchTerm = encodeURIComponent(searchTerm.trim());
    const url = `${process.env.NEXT_PUBLIC_STREET_API}/FullTextSearch?searchTerm=${encodedSearchTerm}&page=${page}&pageSize=${pageSize}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Error fetching data: ${response.statusText}`);
    }

    return response.json(); // Parse and return JSON data
  };

  return useQuery({
    queryKey: [QUERY_KEYS.ADDRESS_SEARCH, searchTerm, page, pageSize],
    queryFn: fetchResults,
    enabled: !!searchTerm, // Query only runs when a valid searchTerm exists
    refetchOnWindowFocus: false, // Prevent refetching on window focus
  });
};

export default useFullTextSearch;
