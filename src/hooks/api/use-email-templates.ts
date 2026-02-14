import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  emailApi,
  TEmailTemplate,
  TCreateTemplateData,
  TUpdateTemplateData,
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
 * Hook to fetch all email templates
 */
export const useEmailTemplates = (params?: {
  category?: string;
  is_active?: boolean;
}) => {
  return useQuery<TEmailTemplate[], Error>({
    queryKey: [QUERY_KEYS.EMAIL_TEMPLATES, params],
    queryFn: async () => {
      const response = await emailApi.getTemplates(params);
      return response.data.data || [];
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a single email template by ID
 */
export const useEmailTemplate = (id: string | undefined) => {
  return useQuery<TEmailTemplate, Error>({
    queryKey: [QUERY_KEYS.EMAIL_TEMPLATE, id],
    queryFn: async () => {
      if (!id) throw new Error('Template ID is required');
      const response = await emailApi.getTemplate(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

/**
 * Hook to fetch only active email templates
 */
export const useActiveEmailTemplates = (category?: string) => {
  return useEmailTemplates({ is_active: true, category });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a new email template
 */
export const useCreateEmailTemplate = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmailTemplate, Error, TCreateTemplateData>({
    mutationFn: async (data) => {
      const response = await emailApi.createTemplate(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('templates.success.created') },
          t('templates.success.created')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_TEMPLATES] });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('templates.errors.createFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error creating email template:', message);
    },
  });
};

/**
 * Hook to update an email template
 */
export const useUpdateEmailTemplate = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TEmailTemplate,
    Error,
    { id: string; data: TUpdateTemplateData }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await emailApi.updateTemplate(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      toast.success(
        getSuccessMessage(
          { message: t('templates.success.updated') },
          t('templates.success.updated')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_TEMPLATES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.EMAIL_TEMPLATE, id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('templates.errors.updateFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error updating email template:', message);
    },
  });
};

/**
 * Hook to delete an email template
 */
export const useDeleteEmailTemplate = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await emailApi.deleteTemplate(id);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('templates.success.deleted') },
          t('templates.success.deleted')
        )
      );
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_TEMPLATES] });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('templates.errors.deleteFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error deleting email template:', message);
    },
  });
};

/**
 * Hook to preview an email template with variables
 */
export const usePreviewEmailTemplate = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation<
    { subject: string; body: string },
    Error,
    { id: string; variables: Record<string, string> }
  >({
    mutationFn: async ({ id, variables }) => {
      const response = await emailApi.previewTemplate(id, variables);
      return response.data.data;
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('templates.errors.previewFailed')
      );
      showError(message, { title: tCommon('error') });
      console.error('Error previewing email template:', message);
    },
  });
};

/**
 * Hook to toggle template active status
 */
export const useToggleEmailTemplateStatus = () => {
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TEmailTemplate, Error, { id: string; is_active: boolean }>(
    {
      mutationFn: async ({ id, is_active }) => {
        const response = await emailApi.updateTemplate(id, { is_active });
        return response.data.data;
      },
      onSuccess: (_, { id, is_active }) => {
        toast.success(
          getSuccessMessage(
            {
              message: is_active
                ? t('templates.success.activated')
                : t('templates.success.deactivated'),
            },
            is_active
              ? t('templates.success.activated')
              : t('templates.success.deactivated')
          )
        );
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.EMAIL_TEMPLATES],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.EMAIL_TEMPLATE, id],
        });
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('templates.errors.toggleFailed')
        );
        showError(message, { title: tCommon('error') });
        console.error('Error toggling email template status:', message);
      },
    }
  );
};
