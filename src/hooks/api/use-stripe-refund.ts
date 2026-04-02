import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  stripeRefundApi,
  CreateStripeRefundInput,
} from '@/data/api/helper/stripe/stripe-refund';
import { QUERY_KEYS } from '@/config/query-config';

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
 * Hook to process a Stripe payment refund
 */
export function useStripeRefund() {
  const t = useTranslations('common');
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateStripeRefundInput) => stripeRefundApi.create(data),
    onSuccess: (response) => {
      const message = response.data?.message || t('success');
      toast.success(message);

      // Invalidate student, appointment, and payment queries so UI reflects refund
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CREDIT_TRANSACTIONS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_BALANCE],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PAYMENT_RECORDS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INSTRUCTOR_APPOINTMENTS],
      });
    },
    onError: (error: unknown) => {
      const message = getErrorMessage(error, t('error'));
      toast.error(message);
    },
  });
}
