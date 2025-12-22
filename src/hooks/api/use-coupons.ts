import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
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
  const t = useTranslations('creditTransactions');

  return useQuery<TCoupon[], Error>(
    [QUERY_KEYS.COUPONS],
    async () => {
      const response = await couponApiHelper.getAll();
      return response.data.data || response.data;
    },
    {
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error fetching coupons:', message);
      },
    }
  );
};

/**
 * Hook to fetch a coupon by ID
 */
export const useCoupon = (id: string | undefined) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TCoupon, Error>(
    [QUERY_KEYS.COUPONS, id],
    async () => {
      if (!id) throw new Error('Coupon ID is required');
      const response = await couponApiHelper.getById(id);
      return response.data.data || response.data;
    },
    {
      enabled: !!id,
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error fetching coupon:', message);
      },
    }
  );
};

/**
 * Hook to fetch a coupon by code
 */
export const useCouponByCode = (code: string | undefined) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TCoupon, Error>(
    [QUERY_KEYS.COUPONS, 'code', code],
    async () => {
      if (!code) throw new Error('Coupon code is required');
      const response = await couponApiHelper.getByCode(code);
      return response.data.data || response.data;
    },
    {
      enabled: !!code && code.length >= 3,
      retry: false, // Don't retry on invalid codes
      onError: (error) => {
        const message = getErrorMessage(error, t('coupons.invalid'));
        console.error('Error fetching coupon by code:', message);
      },
    }
  );
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to validate a coupon
 */
export const useValidateCoupon = () => {
  const t = useTranslations('creditTransactions');

  return useMutation<ValidateCouponResponse, Error, ValidateCouponRequest>(
    async (data) => {
      const response = await couponApiHelper.validate(data);
      return response.data;
    },
    {
      onError: (error) => {
        const message = getErrorMessage(error, t('coupons.invalid'));
        // Don't show toast for validation failures - let the UI handle it
        console.error('Coupon validation failed:', message);
      },
    }
  );
};

/**
 * Hook to redeem a coupon
 */
export const useRedeemCoupon = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<any, Error, RedeemCouponRequest>(
    async (data) => {
      const response = await couponApiHelper.redeem(data);
      return response.data;
    },
    {
      onSuccess: (response) => {
        const message = getSuccessMessage(response, t('coupons.redeem'));
        toast.success(message);

        // Invalidate coupons to update usage counts
        queryClient.invalidateQueries([QUERY_KEYS.COUPONS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error redeeming coupon:', message);
      },
    }
  );
};

/**
 * Hook to create a coupon (admin)
 */
export const useCreateCoupon = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<TCoupon, Error, CreateCouponRequest>(
    async (data) => {
      const response = await couponApiHelper.create(data);
      return response.data.data || response.data;
    },
    {
      onSuccess: (response) => {
        const message = getSuccessMessage(
          response as any,
          t('success.transactionCreated')
        );
        toast.success(message);

        queryClient.invalidateQueries([QUERY_KEYS.COUPONS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error creating coupon:', message);
      },
    }
  );
};

/**
 * Hook to update a coupon (admin)
 */
export const useUpdateCoupon = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<TCoupon, Error, { id: string; data: UpdateCouponRequest }>(
    async ({ id, data }) => {
      const response = await couponApiHelper.update(id, data);
      return response.data.data || response.data;
    },
    {
      onSuccess: (response, { id }) => {
        const message = getSuccessMessage(
          response as any,
          t('success.balanceUpdated')
        );
        toast.success(message);

        queryClient.invalidateQueries([QUERY_KEYS.COUPONS]);
        queryClient.invalidateQueries([QUERY_KEYS.COUPONS, id]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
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
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>(
    async (id) => {
      await couponApiHelper.delete(id);
    },
    {
      onSuccess: () => {
        toast.success(t('success.transactionCreated'));

        queryClient.invalidateQueries([QUERY_KEYS.COUPONS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error deleting coupon:', message);
      },
    }
  );
};
