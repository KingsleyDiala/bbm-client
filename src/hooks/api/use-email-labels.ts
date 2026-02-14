import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TEmailLabel,
  TCreateLabelData,
  TUpdateLabelData,
} from '@/data/api/email';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

/**
 * Helper to extract API error message with fallback
 */
const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
};

/**
 * Helper to extract API success message with fallback
 */
const getSuccessMessage = (
  response: { message?: string },
  fallback: string
): string => {
  return response?.message || fallback;
};

// ============================================================================
// QUERY HOOKS
// ============================================================================

/**
 * Hook to fetch all email labels
 */
export const useEmailLabels = () => {
  return useQuery<TEmailLabel[], Error>({
    queryKey: [QUERY_KEYS.EMAIL_LABELS],
    queryFn: async () => {
      const response = await emailApi.getLabels();
      return response.data.data || [];
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a single email label by ID
 */
export const useEmailLabel = (id: string | undefined) => {
  return useQuery<TEmailLabel, Error>({
    queryKey: [QUERY_KEYS.EMAIL_LABEL, id],
    queryFn: async () => {
      if (!id) throw new Error('Label ID is required');
      const response = await emailApi.getLabel(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a new email label
 */
export const useCreateEmailLabel = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmailLabel, Error, TCreateLabelData>({
    mutationFn: async (data) => {
      const response = await emailApi.createLabel(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('labels.success.created') },
          t('labels.success.created')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('labels.errors.createFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error creating email label:', message);
    },
  });
};

/**
 * Hook to update an email label
 */
export const useUpdateEmailLabel = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TEmailLabel,
    Error,
    { id: string; data: TUpdateLabelData }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await emailApi.updateLabel(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(
        getSuccessMessage(
          { message: t('labels.success.updated') },
          t('labels.success.updated')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABEL, id] });
      // Also invalidate emails since they might have this label
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('labels.errors.updateFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating email label:', message);
    },
  });
};

/**
 * Hook to delete an email label
 */
export const useDeleteEmailLabel = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.deleteLabel(id);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('labels.success.deleted') },
          t('labels.success.deleted')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
      // Also invalidate emails since they might have had this label
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('labels.errors.deleteFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting email label:', message);
    },
  });
};
