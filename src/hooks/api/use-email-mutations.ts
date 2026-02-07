import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TEmail,
  TEmailAttachment,
  TEmailFolder,
  TEmailStatus,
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
// ATTACHMENT MUTATION HOOKS
// ============================================================================

/**
 * Hook to upload an attachment
 *
 * @example
 * const { uploadAttachment, isUploading } = useUploadAttachment();
 *
 * const handleUpload = async (file: File) => {
 *   const attachment = await uploadAttachment(file);
 * };
 */
export const useUploadAttachment = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmailAttachment, Error, File>({
    mutationFn: async (file) => {
      const response = await emailApi.uploadAttachment(file);
      return response.data.data;
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.uploadFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error uploading attachment:', message);
    },
  });

  return {
    uploadAttachment: mutation.mutateAsync,
    isUploading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to delete an attachment
 *
 * @example
 * const { deleteAttachment, isDeleting } = useDeleteAttachment();
 *
 * const handleDelete = async (attachmentId: string) => {
 *   await deleteAttachment(attachmentId);
 * };
 */
export const useDeleteAttachment = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.deleteAttachment(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_ATTACHMENTS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.deleteAttachmentFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting attachment:', message);
    },
  });

  return {
    deleteAttachment: mutation.mutateAsync,
    isDeleting: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to download an attachment
 *
 * @example
 * const { downloadAttachment, isDownloading } = useDownloadAttachment();
 *
 * const handleDownload = async (attachmentId: string, filename: string) => {
 *   const blob = await downloadAttachment(attachmentId);
 *   // Create download link
 *   const url = URL.createObjectURL(blob);
 *   const a = document.createElement('a');
 *   a.href = url;
 *   a.download = filename;
 *   a.click();
 *   URL.revokeObjectURL(url);
 * };
 */
export const useDownloadAttachment = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  const mutation = useMutation<Blob, Error, string>({
    mutationFn: async (attachmentId) => {
      const response = await emailApi.downloadAttachment(attachmentId);
      return response.data;
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.downloadFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error downloading attachment:', message);
    },
  });

  return {
    downloadAttachment: mutation.mutateAsync,
    isDownloading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

// ============================================================================
// EMAIL MOVE/LABEL MUTATION HOOKS
// ============================================================================

/**
 * Hook to move an email to a different folder
 *
 * @example
 * const { moveEmail, isMoving } = useMoveEmail();
 *
 * const handleMove = async () => {
 *   await moveEmail({ id: emailId, folder: 'ARCHIVE' });
 * };
 */
export const useMoveEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, { id: string; folder: TEmailFolder }>({
    mutationFn: async ({ id, folder }) => {
      const response = await emailApi.moveToFolder(id, folder);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, id] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.moveFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error moving email:', message);
    },
  });

  return {
    moveEmail: mutation.mutateAsync,
    isMoving: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to add labels to an email
 *
 * @example
 * const { addLabels, isAdding } = useAddLabelsToEmail();
 *
 * const handleAddLabels = async () => {
 *   await addLabels({ emailId, labelIds: ['label1', 'label2'] });
 * };
 */
export const useAddLabelsToEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, { emailId: string; labelIds: string[] }>({
    mutationFn: async ({ emailId, labelIds }) => {
      // Add labels one by one (could be optimized with a bulk endpoint)
      let result: TEmail | null = null;
      for (const labelId of labelIds) {
        const response = await emailApi.addLabelToEmail(emailId, labelId);
        result = response.data.data;
      }
      if (!result) throw new Error('No labels to add');
      return result;
    },
    onSuccess: (_, { emailId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, emailId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.addLabelsFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error adding labels:', message);
    },
  });

  return {
    addLabels: mutation.mutateAsync,
    isAdding: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to remove labels from an email
 *
 * @example
 * const { removeLabels, isRemoving } = useRemoveLabelsFromEmail();
 *
 * const handleRemoveLabels = async () => {
 *   await removeLabels({ emailId, labelIds: ['label1', 'label2'] });
 * };
 */
export const useRemoveLabelsFromEmail = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, { emailId: string; labelIds: string[] }>({
    mutationFn: async ({ emailId, labelIds }) => {
      // Remove labels one by one (could be optimized with a bulk endpoint)
      let result: TEmail | null = null;
      for (const labelId of labelIds) {
        const response = await emailApi.removeLabelFromEmail(emailId, labelId);
        result = response.data.data;
      }
      if (!result) throw new Error('No labels to remove');
      return result;
    },
    onSuccess: (_, { emailId }) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL, emailId] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.removeLabelsFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error removing labels:', message);
    },
  });

  return {
    removeLabels: mutation.mutateAsync,
    isRemoving: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to assign labels to an email (replaces all existing labels)
 *
 * @example
 * const { assignLabels, isAssigning } = useAssignEmailLabels();
 *
 * const handleAssignLabels = async () => {
 *   await assignLabels({ id: emailId, label_ids: ['label1', 'label2'] });
 * };
 */
export const useAssignEmailLabels = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<TEmail, Error, { id: string; label_ids: string[] }>({
    mutationFn: async ({ id, label_ids }) => {
      const response = await emailApi.update(id, { label_ids });
      return response.data.data;
    },
    onSuccess: async (_, { id }) => {
      toast.success(t('labels.success.assigned'));
      // Refetch queries to ensure fresh data before modal closes
      await Promise.all([
        queryClient.refetchQueries({ queryKey: [QUERY_KEYS.EMAILS] }),
        queryClient.refetchQueries({ queryKey: [QUERY_KEYS.EMAIL, id] }),
        queryClient.refetchQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] }),
      ]);
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('labels.errors.assignFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error assigning labels:', message);
    },
  });

  return {
    assignLabels: mutation.mutateAsync,
    isAssigning: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

// ============================================================================
// BULK OPERATION MUTATION HOOKS
// ============================================================================

/**
 * Hook to bulk move emails to a folder
 *
 * @example
 * const { bulkMoveEmails, isMoving } = useBulkMoveEmails();
 *
 * const handleBulkMove = async () => {
 *   await bulkMoveEmails({ ids: ['id1', 'id2'], folder: 'ARCHIVE' });
 * };
 */
export const useBulkMoveEmails = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<
    { count: number },
    Error,
    { ids: string[]; folder: TEmailFolder }
  >({
    mutationFn: async ({ ids, folder }) => {
      const response = await emailApi.bulkUpdate(ids, { folder });
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.bulkMoved', { count: data.count }) },
          t('success.bulkMoved', { count: data.count })
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkMoveFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk moving emails:', message);
    },
  });

  return {
    bulkMoveEmails: mutation.mutateAsync,
    isMoving: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to bulk mark emails as read/unread
 *
 * @example
 * const { bulkMarkEmails, isMarking } = useBulkMarkEmails();
 *
 * const handleBulkMark = async () => {
 *   await bulkMarkEmails({ ids: ['id1', 'id2'], status: 'READ' });
 * };
 */
export const useBulkMarkEmails = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<
    { count: number },
    Error,
    { ids: string[]; status: TEmailStatus }
  >({
    mutationFn: async ({ ids, status }) => {
      const response = await emailApi.bulkUpdate(ids, { status });
      return response.data.data;
    },
    onSuccess: (data, { status }) => {
      const message =
        status === 'READ'
          ? t('success.bulkMarkedRead', { count: data.count })
          : t('success.bulkMarkedUnread', { count: data.count });
      toast.success(getSuccessMessage({ message }, message));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkMarkFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk marking emails:', message);
    },
  });

  return {
    bulkMarkEmails: mutation.mutateAsync,
    isMarking: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to bulk star/unstar emails
 *
 * @example
 * const { bulkStarEmails, isStarring } = useBulkStarEmails();
 *
 * const handleBulkStar = async () => {
 *   await bulkStarEmails({ ids: ['id1', 'id2'], is_starred: true });
 * };
 */
export const useBulkStarEmails = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<
    { count: number },
    Error,
    { ids: string[]; is_starred: boolean }
  >({
    mutationFn: async ({ ids, is_starred }) => {
      const response = await emailApi.bulkUpdate(ids, { is_starred });
      return response.data.data;
    },
    onSuccess: (data, { is_starred }) => {
      const message = is_starred
        ? t('success.bulkStarred', { count: data.count })
        : t('success.bulkUnstarred', { count: data.count });
      toast.success(getSuccessMessage({ message }, message));
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkStarFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk starring emails:', message);
    },
  });

  return {
    bulkStarEmails: mutation.mutateAsync,
    isStarring: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};

/**
 * Hook to bulk add labels to emails
 *
 * @example
 * const { bulkAddLabels, isAdding } = useBulkAddLabels();
 *
 * const handleBulkAddLabels = async () => {
 *   await bulkAddLabels({ ids: ['id1', 'id2'], label_ids: ['label1'] });
 * };
 */
export const useBulkAddLabels = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const mutation = useMutation<
    { count: number },
    Error,
    { ids: string[]; label_ids: string[] }
  >({
    mutationFn: async ({ ids, label_ids }) => {
      const response = await emailApi.bulkUpdate(ids, { label_ids });
      return response.data.data;
    },
    onSuccess: (data) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.bulkLabelsAdded', { count: data.count }) },
          t('success.bulkLabelsAdded', { count: data.count })
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_LABELS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_SEARCH] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.bulkAddLabelsFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error bulk adding labels:', message);
    },
  });

  return {
    bulkAddLabels: mutation.mutateAsync,
    isAdding: mutation.isPending,
    isSuccess: mutation.isSuccess,
    error: mutation.error,
    reset: mutation.reset,
  };
};
