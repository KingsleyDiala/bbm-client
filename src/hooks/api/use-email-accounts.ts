import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TEmailAccount,
  TCreateEmailAccountData,
  TUpdateEmailAccountData,
  TConnectionTestResponse,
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
 * Hook to fetch all email accounts (admin)
 */
export const useEmailAccounts = () => {
  return useQuery<TEmailAccount[], Error>({
    queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS],
    queryFn: async () => {
      const response = await emailApi.getAccounts();
      return response.data.data || [];
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a single email account by ID
 */
export const useEmailAccount = (id: string | undefined) => {
  return useQuery<TEmailAccount, Error>({
    queryKey: [QUERY_KEYS.EMAIL_ACCOUNT, id],
    queryFn: async () => {
      if (!id) throw new Error('Account ID is required');
      const response = await emailApi.getAccount(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a new email account
 */
export const useCreateEmailAccount = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmailAccount, Error, TCreateEmailAccountData>({
    mutationFn: async (data) => {
      const response = await emailApi.createAccount(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('accounts.success.created') },
          t('accounts.success.created')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('accounts.errors.createFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error creating email account:', message);
    },
  });
};

/**
 * Hook to update an email account
 */
export const useUpdateEmailAccount = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TEmailAccount,
    Error,
    { id: string; data: TUpdateEmailAccountData }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await emailApi.updateAccount(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(
        getSuccessMessage(
          { message: t('accounts.success.updated') },
          t('accounts.success.updated')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.EMAIL_ACCOUNT, id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('accounts.errors.updateFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating email account:', message);
    },
  });
};

/**
 * Hook to delete an email account
 */
export const useDeleteEmailAccount = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.deleteAccount(id);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('accounts.success.deleted') },
          t('accounts.success.deleted')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('accounts.errors.deleteFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting email account:', message);
    },
  });
};

/**
 * Hook to test an email account connection
 */
export const useTestEmailConnection = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation<TConnectionTestResponse['data'], Error, string>({
    mutationFn: async (id) => {
      const response = await emailApi.testConnection(id);
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    },
    onSuccess: (data) => {
      if (data?.imap_connected && data?.smtp_connected) {
        toast.success(
          getSuccessMessage(
            { message: t('accounts.success.connectionSuccess') },
            t('accounts.success.connectionSuccess')
          )
        );
      } else {
        const errors = data?.errors?.join(', ') || '';
        toast.error(
          t('accounts.errors.partialConnection', { errors }) ||
            `Connection partially successful: ${errors}`
        );
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('accounts.errors.connectionFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error testing email connection:', message);
    },
  });
};

/**
 * Hook to test connection with credentials (before saving)
 */
export const useTestEmailConnectionWithCredentials = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation<
    TConnectionTestResponse['data'],
    Error,
    TCreateEmailAccountData
  >({
    mutationFn: async (data) => {
      const response = await emailApi.testConnectionWithCredentials(data);
      if (!response.data.success) {
        throw new Error(response.data.message);
      }
      return response.data.data;
    },
    onSuccess: (data) => {
      if (data?.imap_connected && data?.smtp_connected) {
        toast.success(
          getSuccessMessage(
            { message: t('accounts.success.connectionSuccess') },
            t('accounts.success.connectionSuccess')
          )
        );
      } else {
        const errors = data?.errors?.join(', ') || '';
        toast.error(
          t('accounts.errors.partialConnection', { errors }) ||
            `Connection partially successful: ${errors}`
        );
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('accounts.errors.connectionFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error testing email connection:', message);
    },
  });
};

/**
 * Hook to sync an email account
 */
export const useSyncEmailAccount = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    {
      success: boolean;
      message?: string;
      data: { folder: string; synced: number; errors: string[] };
    },
    Error,
    string
  >({
    mutationFn: async (id) => {
      const response = await emailApi.syncAccount(id);
      return response.data;
    },
    onSuccess: (result) => {
      if (result.success) {
        toast.success(
          result.message || t('accounts.success.syncCompleted')
        );
      } else {
        // Backend returned 200 but success: false (sync completed with errors)
        const message =
          result.message || t('accounts.errors.syncFailed');
        showError(message, { title: tCommon('error') });
        console.warn('Sync completed with errors:', result.data?.errors);
      }
      // Invalidate emails to show any new synced emails
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('accounts.errors.syncFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error syncing email account:', message);
    },
  });
};

/**
 * Hook to set an email account as default
 */
export const useSetDefaultEmailAccount = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmailAccount, Error, string>({
    mutationFn: async (id) => {
      const response = await emailApi.setDefaultAccount(id);
      return response.data.data;
    },
    onSuccess: (_, id) => {
      toast.success(
        getSuccessMessage(
          { message: t('accounts.success.setDefault') },
          t('accounts.success.setDefault')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ACCOUNTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.EMAIL_ACCOUNT, id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('accounts.errors.setDefaultFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error setting default email account:', message);
    },
  });
};
