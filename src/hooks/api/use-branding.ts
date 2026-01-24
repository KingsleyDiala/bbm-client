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
 */
export const useUpdateBranding = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateBrandingRequest) => {
      const response = await brandingApiHelper.updateBranding(data);
      return response.data;
    },
    onSuccess: (response, { business_id }) => {
      const message = getSuccessMessage(
        response,
        t('branding.success.updated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, business_id],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('branding.errors.updateFailed')
      );
      toast.error(message);
    },
  });
};

/**
 * Hook to upload logo
 */
export const useUploadLogo = () => {
  const t = useTranslations('standalone-invoice');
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
    onSuccess: (response, { businessId }) => {
      const message = getSuccessMessage(
        response,
        t('branding.success.logoUploaded')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, businessId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('branding.errors.logoUploadFailed')
      );
      toast.error(message);
    },
  });
};

/**
 * Hook to remove logo
 */
export const useRemoveLogo = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const response = await brandingApiHelper.removeLogo(businessId);
      return response.data;
    },
    onSuccess: (response, businessId) => {
      const message = getSuccessMessage(
        response,
        t('branding.success.logoRemoved')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BRANDING, businessId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('branding.errors.logoRemoveFailed')
      );
      toast.error(message);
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
  const queryClient = useQueryClient();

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
      const message = getErrorMessage(
        error,
        t('payments.errors.updateFailed')
      );
      toast.error(message);
    },
  });
};

/**
 * Hook to test Stripe connection
 */
export const useTestStripeConnection = () => {
  const t = useTranslations('standalone-invoice');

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
        toast.error(t('payments.errors.stripeNotConnected'));
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('payments.errors.stripeTestFailed')
      );
      toast.error(message);
    },
  });
};

/**
 * Hook to test PayPal connection
 */
export const useTestPayPalConnection = () => {
  const t = useTranslations('standalone-invoice');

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
        toast.error(t('payments.errors.paypalNotConnected'));
      }
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('payments.errors.paypalTestFailed')
      );
      toast.error(message);
    },
  });
};
