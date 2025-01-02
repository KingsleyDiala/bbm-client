import toast from 'react-hot-toast';
import {
  useQuery,
  UseQueryResult,
  useMutation,
  UseMutationResult,
} from 'react-query';

type FetchFunction<R> = (id?: string | number) => Promise<R | R[]>;
type UpdateInput<T> = { data: Partial<T>; id: string | number };

interface UseGlobalFetchOptions<T, R> {
  queryKey: string;
  fetchFunction: FetchFunction<R>;
  createFunction: (data: T) => Promise<R>; // Create with full type
  updateFunction: (input: UpdateInput<T>) => Promise<R>; // Update with partial type
  onSuccess?: (data: R | R[]) => void;
  onError?: (error: unknown) => void;
  cacheTime?: number;
  staleTime?: number;
  retry?: number;
  refetchInterval?: number;
}

export const useGlobalFetch = <T, R>({
  queryKey,
  fetchFunction,
  createFunction,
  updateFunction,
  onSuccess,
  onError,
  cacheTime = 30 * 60 * 1000, // Default 30 minutes
  staleTime = 5 * 60 * 1000, // Default 5 minutes
  retry = 3,
  refetchInterval = 60 * 1000, // Default 1 minute
}: UseGlobalFetchOptions<T, R>) => {
  // Fetch Data
  const useFetchData = (id?: string | number): UseQueryResult<R | R[]> => {
    return useQuery([queryKey, id], () => fetchFunction(id), {
      staleTime,
      cacheTime,
      retry,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000),
      refetchInterval,
      refetchIntervalInBackground: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      onSuccess: (data) => {
        if (onSuccess) onSuccess(data);
      },
      onError: (error) => {
        const errorMessage =
          (error as Error).message || `Fehler beim Abrufen von ${queryKey}.`;
        if (onError) {
          onError(error);
        } else {
          toast.error(errorMessage);
          console.error(`Error fetching ${queryKey}:`, error);
        }
      },
    });
  };

  // Create Data
  const useCreateData = (): UseMutationResult<R, unknown, T> =>
    useMutation((data: T) => createFunction(data), {
      onSuccess: (data) => {
        toast.success(`Erfolgreich angelegt.`);
        if (onSuccess) onSuccess(data);
      },
      onError: (error) => {
        const errorMessage =
          (error as Error).message || `Fehler beim Erstellen von ${queryKey}.`;
        if (onError) {
          onError(error);
        } else {
          toast.error(errorMessage);
          console.error(`Error creating ${queryKey}:`, error);
        }
      },
    });

  // Update Data
  const useUpdateData = (): UseMutationResult<R, unknown, UpdateInput<T>> =>
    useMutation(
      ({ data, id }: UpdateInput<T>) => updateFunction({ data, id }),
      {
        onSuccess: (data) => {
          toast.success(`${queryKey} erfolgreich aktualisiert.`);
          if (onSuccess) onSuccess(data);
        },
        onError: (error) => {
          const errorMessage =
            (error as Error).message ||
            `Fehler beim Aktualisieren von ${queryKey}.`;
          if (onError) {
            onError(error);
          } else {
            toast.error(errorMessage);
            console.error(`Error updating ${queryKey}:`, error);
          }
        },
      }
    );

  return { useFetchData, useCreateData, useUpdateData };
};
