import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import {
  brandingApiHelper,
  UpdateBrandingRequest,
  UpdatePaymentSettingsRequest,
  GetBrandingResponse,
  GetPaymentSettingsResponse,
} from '@/data/api/helper/standalone/branding-data';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// HELPERS
// ============================================================================

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
};

const getSuccessMessage = (
  response: { message?: string },
  fallback: string
): string => {
  return response?.message || fallback;
};

// ============================================================================
// BRANDING QUERY HOOKS
// ============================================================================

/**
 * Hook to fetch branding settings
 */
export const useBranding = (businessId: string) => {
  return useQuery<GetBrandingResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BRANDING, businessId],
    queryFn: async () => {
      const response = await brandingApiHelper.getBranding(businessId);
      return response.data.data;
    },
    enabled: !!businessId,
  });
};

/**
 * Hook to fetch payment settings
 */
export const usePaymentSettings = (businessId: string) => {
  return useQuery<GetPaymentSettingsResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_PAYMENT_SETTINGS, businessId],
    queryFn: async () => {
      const response = await brandingApiHelper.getPaymentSettings(businessId);
      return response.data.data;
    },
    enabled: !!businessId,
  });
};

// ============================================================================
// BRANDING MUTATION HOOKS
// ============================================================================

/**
 * Hook to update branding settings
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateBranding = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateBrandingRequest) => {
      const response = await brandingApiHelper.updateBranding(data);
      return response.data;
    },
    onSuccess: (_response, { business_id }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, business_id],
      });
    },
  });
};

/**
 * Hook to upload logo
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUploadLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      businessId,
      file,
    }: {
      businessId: string;
      file: File;
    }) => {
      const response = await brandingApiHelper.uploadLogo(businessId, file);
      return response.data;
    },
    onSuccess: (_response, { businessId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, businessId],
      });
    },
  });
};

/**
 * Hook to remove logo
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useRemoveLogo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const response = await brandingApiHelper.removeLogo(businessId);
      return response.data;
    },
    onSuccess: (_response, businessId) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, businessId],
      });
    },
  });
};

// ============================================================================
// PAYMENT SETTINGS MUTATION HOOKS
// ============================================================================

/**
 * Hook to update payment settings
 */
export const useUpdatePaymentSettings = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (data: UpdatePaymentSettingsRequest) => {
      const response = await brandingApiHelper.updatePaymentSettings(data);
      return response.data;
    },
    onSuccess: (response, { business_id }) => {
      const message = getSuccessMessage(
        response,
        t('payments.success.updated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_PAYMENT_SETTINGS, business_id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('payments.errors.updateFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to test Stripe connection
 */
export const useTestStripeConnection = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const response = await brandingApiHelper.testStripeConnection(businessId);
      return response.data;
    },
    onSuccess: (response) => {
      const connected = response.data?.connected;
      if (connected) {
        toast.success(t('payments.success.stripeConnected'));
      } else {
        showError(t('payments.errors.stripeNotConnected'), {
          title: tCommon('error'),
        });
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('payments.errors.stripeTestFailed')
      );
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to test PayPal connection
 */
export const useTestPayPalConnection = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const response = await brandingApiHelper.testPayPalConnection(businessId);
      return response.data;
    },
    onSuccess: (response) => {
      const connected = response.data?.connected;
      if (connected) {
        toast.success(t('payments.success.paypalConnected'));
      } else {
        showError(t('payments.errors.paypalNotConnected'), {
          title: tCommon('error'),
        });
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('payments.errors.paypalTestFailed')
      );
      showError(message, { title: tCommon('error') });
    },
  });
};
