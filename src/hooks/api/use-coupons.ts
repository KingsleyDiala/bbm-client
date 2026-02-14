import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  couponApiHelper,
  TCoupon,
  ValidateCouponRequest,
  ValidateCouponResponse,
  RedeemCouponRequest,
  CreateCouponRequest,
  UpdateCouponRequest,
} from '@/data/api/helper/fahrschule/coupon-data';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';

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
 * Hook to fetch all coupons
 */
export const useCoupons = () => {
  return useQuery<TCoupon[], Error>({
    queryKey: [QUERY_KEYS.COUPONS],
    queryFn: async () => {
      const response = await couponApiHelper.getAll();
      return response.data.data || response.data;
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a coupon by ID
 */
export const useCoupon = (id: string | undefined) => {
  return useQuery<TCoupon, Error>({
    queryKey: [QUERY_KEYS.COUPONS, id],
    queryFn: async () => {
      if (!id) throw new Error('Coupon ID is required');
      const response = await couponApiHelper.getById(id);
      return response.data.data || response.data;
    },
    enabled: !!id,
  });
};

/**
 * Hook to fetch a coupon by code
 */
export const useCouponByCode = (code: string | undefined) => {
  return useQuery<TCoupon, Error>({
    queryKey: [QUERY_KEYS.COUPONS, 'code', code],
    queryFn: async () => {
      if (!code) throw new Error('Coupon code is required');
      const response = await couponApiHelper.getByCode(code);
      return response.data.data || response.data;
    },
    enabled: !!code && code.length >= 3,
    retry: false, // Don't retry on invalid codes
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to validate a coupon
 */
export const useValidateCoupon = () => {
  const t = useTranslations('creditTransactions');

  return useMutation<ValidateCouponResponse, Error, ValidateCouponRequest>({
    mutationFn: async (data) => {
      const response = await couponApiHelper.validate(data);
      return response.data;
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('coupons.invalid'));
      // Don't show toast for validation failures - let the UI handle it
      console.error('Coupon validation failed:', message);
    },
  });
};

/**
 * Hook to redeem a coupon
 */
export const useRedeemCoupon = () => {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<any, Error, RedeemCouponRequest>({
    mutationFn: async (data) => {
      const response = await couponApiHelper.redeem(data);
      return response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(response, t('coupons.redeem'));
      toast.success(message);

      // Invalidate coupons to update usage counts
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COUPONS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.fetchFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error redeeming coupon:', message);
    },
  });
};

/**
 * Hook to create a coupon (admin)
 */
export const useCreateCoupon = () => {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TCoupon, Error, CreateCouponRequest>({
    mutationFn: async (data) => {
      const response = await couponApiHelper.create(data);
      return response.data.data || response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(
        response as any,
        t('coupons.success.created')
      );
      toast.success(message);

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COUPONS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.fetchFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error creating coupon:', message);
    },
  });
};

/**
 * Hook to update a coupon (admin)
 */
export const useUpdateCoupon = () => {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TCoupon, Error, { id: string; data: UpdateCouponRequest }>(
    {
      mutationFn: async ({ id, data }) => {
        const response = await couponApiHelper.update(id, data);
        return response.data.data || response.data;
      },
      onSuccess: (response, { id }) => {
        const message = getSuccessMessage(
          response as any,
          t('coupons.success.updated')
        );
        toast.success(message);

        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COUPONS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COUPONS, id] });
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        showError(message, { title: tCommon('error') });
        console.error('Error updating coupon:', message);
      },
    }
  );
};

/**
 * Hook to delete a coupon (admin)
 */
export const useDeleteCoupon = () => {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await couponApiHelper.delete(id);
    },
    onSuccess: () => {
      toast.success(t('coupons.success.deleted'));

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COUPONS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.fetchFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting coupon:', message);
    },
  });
};
