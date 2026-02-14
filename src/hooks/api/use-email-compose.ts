import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { emailApi, TEmail, TScheduledEmail } from '@/data/api/email';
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
// TYPE DEFINITIONS
// ============================================================================

export interface SendEmailData {
  email_account_id: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body_html: string;
  body_text?: string;
  attachments?: File[];
}

export interface SaveDraftData {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body_html?: string;
  body_text?: string;
  attachments?: File[];
}

export interface UpdateDraftData extends SaveDraftData {
  id: string;
}

export interface ReplyEmailData {
  id: string;
  body_html: string;
  body_text?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: File[];
}

export interface ForwardEmailData {
  id: string;
  to: string[];
  body_html?: string;
  body_text?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: File[];
}

export interface ScheduleEmailData {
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

export interface UpdateScheduledEmailData {
  id: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body_html?: string;
  body_text?: string;
  scheduled_for?: string;
}

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to send an email
 *
 * @example
 * const { sendEmail, isSending } = useSendEmail();
 *
 * const handleSend = async () => {
 *   await sendEmail({
 *     to: ['recipient@example.com'],
 *     subject: 'Hello',
 *     body_html: '<p>Hello World</p>',
 *     attachments: files,
 *   });
 * };
 */
export const useSendEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, SendEmailData>({
    mutationFn: async (data) => {
      const response = await emailApi.sendEmail(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.sent')));
      // Invalidate email queries to refresh lists
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.sendFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error sending email:', message);
    },
  });

  return {
    sendEmail: mutation.mutateAsync,
    isSending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to save a new draft
 *
 * @example
 * const { saveDraft, isSaving } = useSaveDraft();
 *
 * const handleSaveDraft = async () => {
 *   await saveDraft({
 *     to: ['recipient@example.com'],
 *     subject: 'Draft Subject',
 *     body_html: '<p>Draft content</p>',
 *   });
 * };
 */
export const useSaveDraft = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, SaveDraftData>({
    mutationFn: async (data) => {
      const response = await emailApi.saveDraft(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.saved')));
      // Invalidate email queries to refresh draft list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.sendFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error saving draft:', message);
    },
  });

  return {
    saveDraft: mutation.mutateAsync,
    isSaving: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to update an existing draft
 *
 * @example
 * const { updateDraft, isUpdating } = useUpdateDraft();
 *
 * const handleUpdateDraft = async () => {
 *   await updateDraft({
 *     id: draftId,
 *     subject: 'Updated Subject',
 *     body_html: '<p>Updated content</p>',
 *   });
 * };
 */
export const useUpdateDraft = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, UpdateDraftData>({
    mutationFn: async ({ id, ...data }) => {
      const response = await emailApi.updateDraft(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(getSuccessMessage({}, t('success.saved')));
      // Invalidate email queries to refresh draft list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.sendFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating draft:', message);
    },
  });

  return {
    updateDraft: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to delete a draft
 *
 * @example
 * const { deleteDraft, isDeleting } = useDeleteDraft();
 *
 * const handleDeleteDraft = async () => {
 *   await deleteDraft(draftId);
 * };
 */
export const useDeleteDraft = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.deleteDraft(id);
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.draftDeleted')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_DRAFTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.deleteDraftFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting draft:', message);
    },
  });

  return {
    deleteDraft: mutation.mutateAsync,
    isDeleting: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to send a draft
 *
 * @example
 * const { sendDraft, isSending } = useSendDraft();
 *
 * const handleSendDraft = async () => {
 *   await sendDraft(draftId);
 * };
 */
export const useSendDraft = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, string>({
    mutationFn: async (id) => {
      const response = await emailApi.sendDraft(id);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.sent')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_DRAFTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.sendFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error sending draft:', message);
    },
  });

  return {
    sendDraft: mutation.mutateAsync,
    isSending: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to reply to an email
 *
 * @example
 * const { replyToEmail, isReplying } = useReplyToEmail();
 *
 * const handleReply = async () => {
 *   await replyToEmail({
 *     id: emailId,
 *     body_html: '<p>My reply</p>',
 *   });
 * };
 */
export const useReplyToEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, ReplyEmailData>({
    mutationFn: async ({ id, ...data }) => {
      const response = await emailApi.replyToEmail(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(getSuccessMessage({}, t('success.replied')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.replyFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error replying to email:', message);
    },
  });

  return {
    replyToEmail: mutation.mutateAsync,
    isReplying: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to forward an email
 *
 * @example
 * const { forwardEmail, isForwarding } = useForwardEmail();
 *
 * const handleForward = async () => {
 *   await forwardEmail({
 *     id: emailId,
 *     to: ['recipient@example.com'],
 *   });
 * };
 */
export const useForwardEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, ForwardEmailData>({
    mutationFn: async ({ id, ...data }) => {
      const response = await emailApi.forwardEmail(id, data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.forwarded')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.forwardFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error forwarding email:', message);
    },
  });

  return {
    forwardEmail: mutation.mutateAsync,
    isForwarding: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to schedule an email for later sending
 *
 * @example
 * const { scheduleEmail, isScheduling } = useScheduleEmail();
 *
 * const handleSchedule = async () => {
 *   await scheduleEmail({
 *     to: ['recipient@example.com'],
 *     subject: 'Scheduled email',
 *     body_html: '<p>Hello</p>',
 *     scheduled_for: '2024-01-15T10:00:00Z',
 *   });
 * };
 */
export const useScheduleEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TScheduledEmail, Error, ScheduleEmailData>({
    mutationFn: async (data) => {
      const response = await emailApi.scheduleEmail(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.scheduled')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.scheduleFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error scheduling email:', message);
    },
  });

  return {
    scheduleEmail: mutation.mutateAsync,
    isScheduling: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to update a scheduled email
 *
 * @example
 * const { updateScheduledEmail, isUpdating } = useUpdateScheduledEmail();
 *
 * const handleUpdate = async () => {
 *   await updateScheduledEmail({
 *     id: scheduledEmailId,
 *     scheduled_for: '2024-01-16T10:00:00Z',
 *   });
 * };
 */
export const useUpdateScheduledEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TScheduledEmail, Error, UpdateScheduledEmailData>({
    mutationFn: async ({ id, ...data }) => {
      const response = await emailApi.updateScheduledEmail(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(getSuccessMessage({}, t('success.scheduledUpdated')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.SCHEDULED_EMAIL, id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.updateScheduledFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating scheduled email:', message);
    },
  });

  return {
    updateScheduledEmail: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to cancel a scheduled email
 *
 * @example
 * const { cancelScheduledEmail, isCancelling } = useCancelScheduledEmail();
 *
 * const handleCancel = async () => {
 *   await cancelScheduledEmail(scheduledEmailId);
 * };
 */
export const useCancelScheduledEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.cancelScheduledEmail(id);
    },
    onSuccess: () => {
      toast.success(getSuccessMessage({}, t('success.scheduledCancelled')));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.SCHEDULED_EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.cancelScheduledFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error cancelling scheduled email:', message);
    },
  });

  return {
    cancelScheduledEmail: mutation.mutateAsync,
    isCancelling: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};
