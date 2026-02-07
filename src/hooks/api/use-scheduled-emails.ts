import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TScheduledEmail,
  TEmailFilters,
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
 * Hook to fetch scheduled emails with optional filters
 */
export const useScheduledEmails = (filters?: TEmailFilters) => {
  return useQuery<PaginatedResponse<TScheduledEmail>, Error>({
    queryKey: [QUERY_KEYS.SCHEDULED_EMAILS, filters],
    queryFn: async () => {
      const response = await emailApi.getScheduledEmails(filters);
      return response.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single scheduled email by ID
 */
export const useScheduledEmail = (id: string | undefined) => {
  return useQuery<TScheduledEmail, Error>({
    queryKey: [QUERY_KEYS.SCHEDULED_EMAIL, id],
    queryFn: async () => {
      if (!id) throw new Error('Scheduled email ID is required');
      const response = await emailApi.getScheduledEmail(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to schedule a new email
 */
export const useScheduleEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TScheduledEmail,
    Error,
    {
      email_account_id: string;
      to: string[];
      cc?: string[];
      bcc?: string[];
      subject: string;
      body_html: string;
      body_text?: string;
      scheduled_for: string;
      attachments?: File[];
    }
  >({
    mutationFn: async (data) => {
      const response = await emailApi.scheduleEmail(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('success.scheduled') },
          t('success.scheduled')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.scheduleFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error scheduling email:', message);
    },
  });
};

/**
 * Hook to update a scheduled email
 */
export const useUpdateScheduledEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TScheduledEmail,
    Error,
    {
      id: string;
      data: {
        to?: string[];
        cc?: string[];
        bcc?: string[];
        subject?: string;
        body_html?: string;
        body_text?: string;
        scheduled_for?: string;
        attachments?: File[];
        keep_attachment_ids?: string[];
      };
    }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await emailApi.updateScheduledEmail(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.scheduledUpdated') },
          t('success.scheduledUpdated')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.SCHEDULED_EMAIL, id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.scheduledUpdateFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating scheduled email:', message);
    },
  });
};

/**
 * Hook to cancel a scheduled email
 */
export const useCancelScheduledEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.cancelScheduledEmail(id);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('success.scheduledCancelled') },
          t('success.scheduledCancelled')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.scheduledCancelFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error cancelling scheduled email:', message);
    },
  });
};
