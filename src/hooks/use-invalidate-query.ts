import { useQueryClient } from '@tanstack/react-query';

/**
 * Custom hook to invalidate a specific query in React Query.
 * @param queryKey The key of the query to invalidate (must be an array in TanStack Query v5).
 * @returns A function that invalidates the query, triggering a refetch.
 */
const useInvalidateQuery = (queryKey: unknown[]) => {
  const queryClient = useQueryClient();

  /**
   * Invalidate the specified query.
   */
  const invalidateQuery = async () => {
    if (!queryKey || !queryKey.length) {
      console.warn('No query key provided for invalidation.');
      return;
    }

    try {
      await queryClient.invalidateQueries({ queryKey });
    } catch (error) {
      console.error(`Error invalidating query with key "${queryKey}":`, error);
    }
  };

  return invalidateQuery;
};

export default useInvalidateQuery;
