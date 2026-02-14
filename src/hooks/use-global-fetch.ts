import toast from 'react-hot-toast';
import { useCommonTranslation } from '@/hooks/use-translation';
import {
  useQuery,
  UseQueryResult,
  useMutation,
  UseMutationResult,
} from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

type FetchFunction<R> = (id?: string | number) => Promise<R | R[]>;
type UpdateInput<T> = { data: Partial<T>; id: string | number };

interface UseGlobalFetchOptions<T, R> {
  queryKey: string;
  fetchFunction: FetchFunction<R>;
  createFunction: (data: T) => Promise<R>; // Create with full type
  updateFunction: (input: UpdateInput<T>) => Promise<R>; // Update with partial type
  onSuccess?: (data: R | R[]) => void;
  onError?: (error: unknown) => void;
  gcTime?: number;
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
}: UseGlobalFetchOptions<T, R>) => {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  // Fetch Data
  const useFetchData = (
    id?: string | number
  ): UseQueryResult<R | R[], unknown> => {
    return useQuery({
      queryKey: [queryKey, id],
      queryFn: () => fetchFunction(id),
    });
  };

  // Create Data
  const useCreateData = (): UseMutationResult<R, unknown, T> =>
    useMutation({
      mutationFn: (data: T) => createFunction(data),
      onSuccess: (data) => {
        toast.success(t('toast.success.createdSuccessfully'));
        if (onSuccess) onSuccess(data);
      },
      onError: (error) => {
        const errorMessage =
          (error as Error).message || t('toast.errors.createFailed');
        if (onError) {
          onError(error);
        } else {
          showError(errorMessage, { title: t('error') });
          console.error(`Error creating ${queryKey}:`, error);
        }
      },
    });

  // Update Data
  const useUpdateData = (): UseMutationResult<R, unknown, UpdateInput<T>> =>
    useMutation({
      mutationFn: ({ data, id }: UpdateInput<T>) =>
        updateFunction({ data, id }),
      onSuccess: (data) => {
        toast.success(
          t('toast.success.updatedSuccessfully', { item: queryKey })
        );
        if (onSuccess) onSuccess(data);
      },
      onError: (error) => {
        const errorMessage =
          (error as Error).message || t('toast.errors.updateFailed');
        if (onError) {
          onError(error);
        } else {
          showError(errorMessage, { title: t('error') });
          console.error(`Error updating ${queryKey}:`, error);
        }
      },
    });

  return { useFetchData, useCreateData, useUpdateData };
};
