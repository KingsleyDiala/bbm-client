import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TEmail,
  TEmailFolder,
  TEmailStatus,
  TEmailFilters,
  TEmailSearchParams,
  PaginatedResponse,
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
 * Hook to fetch emails with optional filters
 */
export const useEmails = (filters?: TEmailFilters) => {
  return useQuery<PaginatedResponse<TEmail>, Error>({
    queryKey: [QUERY_KEYS.EMAILS, filters],
    queryFn: async () => {
      const response = await emailApi.getAll(filters);
      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single email by ID
 */
export const useEmail = (id: string | undefined) => {
  return useQuery<TEmail, Error>({
    queryKey: [QUERY_KEYS.EMAIL, id],
    queryFn: async () => {
      if (!id) throw new Error('Email ID is required');
      const response = await emailApi.getOne(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

/**
 * Hook to fetch email statistics
 */
export const useEmailStats = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.EMAIL_STATS],
    queryFn: async () => {
      const response = await emailApi.getStats();
      return response.data.data;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // 1 minute
  });
};

/**
 * Hook to search emails
 */
export const useSearchEmails = (
  params: TEmailSearchParams,
  enabled: boolean = true
) => {
  return useQuery<PaginatedResponse<TEmail>, Error>({
    queryKey: [QUERY_KEYS.EMAIL_SEARCH, params],
    queryFn: async () => {
      const response = await emailApi.search(params);
      return response.data;
    },
    enabled: enabled && !!params.query,
    placeholderData: (previousData) => previousData,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to update an email (mark as read, star, move to folder, add labels)
 */
export const useUpdateEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TEmail,
    Error,
    {
      id: string;
      data: {
        status?: TEmailStatus;
        is_starred?: boolean;
        folder?: TEmailFolder;
        label_ids?: string[];
      };
    }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await emailApi.update(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.updateFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating email:', message);
    },
  });
};

/**
 * Hook to delete an email
 */
export const useDeleteEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { id: string; permanent?: boolean }>({
    mutationFn: async ({ id, permanent }) => {
      await emailApi.delete(id, permanent);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('success.deleted') },
          t('success.deleted')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.deleteFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting email:', message);
    },
  });
};

/**
 * Hook to bulk delete emails
 */
export const useBulkDeleteEmails = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    { count: number },
    Error,
    { ids: string[]; permanent?: boolean }
  >({
    mutationFn: async ({ ids, permanent }) => {
      const response = await emailApi.bulkDelete(ids, permanent);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.bulkDeleted', { count: data.count }) },
          t('success.bulkDeleted', { count: data.count })
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkDeleteFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk deleting emails:', message);
    },
  });
};

/**
 * Hook to bulk update emails
 */
export const useBulkUpdateEmails = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    { count: number },
    Error,
    {
      ids: string[];
      data: {
        status?: TEmailStatus;
        is_starred?: boolean;
        folder?: TEmailFolder;
        label_ids?: string[];
      };
    }
  >({
    mutationFn: async ({ ids, data }) => {
      const response = await emailApi.bulkUpdate(ids, data);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.bulkUpdated', { count: data.count }) },
          t('success.bulkUpdated', { count: data.count })
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkUpdateFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk updating emails:', message);
    },
  });
};

/**
 * Hook to mark an email as read
 */
export const useMarkEmailAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation<TEmail, Error, string>({
    mutationFn: async (id) => {
      const response = await emailApi.markAsRead(id);
      return response.data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
  });
};

/**
 * Hook to mark an email as unread
 */
export const useMarkEmailAsUnread = () => {
  const queryClient = useQueryClient();

  return useMutation<TEmail, Error, string>({
    mutationFn: async (id) => {
      const response = await emailApi.markAsUnread(id);
      return response.data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
  });
};

/**
 * Hook to mark all emails in a folder as read
 */
export const useMarkAllEmailsAsRead = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<{ count: number }, Error, TEmailFolder | undefined>({
    mutationFn: async (folder) => {
      const response = await emailApi.markAllAsRead(folder);
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.markedAllRead', { count: data.count }) },
          t('success.markedAllRead', { count: data.count })
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.markAllReadFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error marking all emails as read:', message);
    },
  });
};

/**
 * Hook to toggle star on an email
 */
export const useToggleEmailStar = () => {
  const queryClient = useQueryClient();

  return useMutation<TEmail, Error, { id: string; is_starred: boolean }>({
    mutationFn: async ({ id, is_starred }) => {
      const response = await emailApi.toggleStar(id, is_starred);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
    },
  });
};

/**
 * Hook to move an email to a folder
 */
export const useMoveEmailToFolder = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmail, Error, { id: string; folder: TEmailFolder }>({
    mutationFn: async ({ id, folder }) => {
      const response = await emailApi.moveToFolder(id, folder);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.moveFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error moving email:', message);
    },
  });
};

/**
 * Hook to add a label to an email
 */
export const useAddLabelToEmail = () => {
  const queryClient = useQueryClient();

  return useMutation<TEmail, Error, { emailId: string; labelId: string }>({
    mutationFn: async ({ emailId, labelId }) => {
      const response = await emailApi.addLabelToEmail(emailId, labelId);
      return response.data.data;
    },
    onSuccess: (_, { emailId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, emailId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
    },
  });
};

/**
 * Hook to remove a label from an email
 */
export const useRemoveLabelFromEmail = () => {
  const queryClient = useQueryClient();

  return useMutation<TEmail, Error, { emailId: string; labelId: string }>({
    mutationFn: async ({ emailId, labelId }) => {
      const response = await emailApi.removeLabelFromEmail(emailId, labelId);
      return response.data.data;
    },
    onSuccess: (_, { emailId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, emailId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
    },
  });
};
