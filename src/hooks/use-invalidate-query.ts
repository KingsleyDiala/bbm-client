import { useQueryClient } from 'react-query';

/**
 * Custom hook to invalidate a specific query in React Query.
 * @param queryKey The key of the query to invalidate.
 * @returns A function that invalidates the query, triggering a refetch.
 */
const useInvalidateQuery = (queryKey: string | unknown[]) => {
  const queryClient = useQueryClient();

  /**
   * Invalidate the specified query.
   */
  const invalidateQuery = async () => {
    if (!queryKey) {
      console.warn('No query key provided for invalidation.');
      return;
    }

    try {
      await queryClient.invalidateQueries(queryKey);
    } catch (error) {
      console.error(`Error invalidating query with key "${queryKey}":`, error);
    }
  };

  return invalidateQuery;
};

export default useInvalidateQuery;
