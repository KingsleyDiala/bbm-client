'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  paymentCollectionData,
  TPayerType,
  TPaymentCollectionInput,
  TPaymentRecordStatus,
} from '@/data/api/helper/fahrschule/payment-collection-data';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// =============================================================================
// Query Hooks
// =============================================================================

/**
 * Hook to fetch payment collection settings
 */
export function usePaymentCollectionSettings() {
  return useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_COLLECTION_SETTINGS],
    queryFn: async () => {
      const response = await paymentCollectionData.getSettings();
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to fetch payer info (Step 1 of wizard)
 */
export function usePayerInfo(
  payerType: TPayerType | null,
  payerId: string | null
) {
  return useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_COLLECTION_PAYER_INFO, payerType, payerId],
    queryFn: async () => {
      if (!payerType || !payerId) throw new Error('Payer type and ID required');
      const response = await paymentCollectionData.getPayerInfo(
        payerType,
        payerId
      );
      return response.data.data;
    },
    enabled: !!payerType && !!payerId,
  });
}

/**
 * Hook to fetch unpaid invoices for a payer (Step 2 of wizard)
 */
export function useUnpaidInvoices(
  payerType: TPayerType | null,
  payerId: string | null
) {
  return useQuery({
    queryKey: [
      QUERY_KEYS.PAYMENT_COLLECTION_UNPAID_INVOICES,
      payerType,
      payerId,
    ],
    queryFn: async () => {
      if (!payerType || !payerId) throw new Error('Payer type and ID required');
      const response = await paymentCollectionData.getUnpaidInvoices(
        payerType,
        payerId
      );
      return response.data.data;
    },
    enabled: !!payerType && !!payerId,
  });
}

/**
 * Hook to fetch advance payment preview (Smart Top-Up)
 * Shows how an advance payment will be allocated to open invoices
 */
export function useAdvancePaymentPreview(
  payerType: TPayerType | null,
  payerId: string | null,
  amount: number | null
) {
  return useQuery({
    queryKey: [
      QUERY_KEYS.PAYMENT_COLLECTION_ADVANCE_PREVIEW,
      payerType,
      payerId,
      amount,
    ],
    queryFn: async () => {
      if (!payerType || !payerId || !amount || amount <= 0) {
        throw new Error('Valid payer type, ID and amount required');
      }
      const response = await paymentCollectionData.getAdvancePaymentPreview(
        payerType,
        payerId,
        amount
      );
      return response.data.data;
    },
    enabled: !!payerType && !!payerId && !!amount && amount > 0,
    staleTime: 30 * 1000, // 30 seconds - preview data can change with balance
  });
}

/**
 * Hook to fetch a single payment record
 */
export function usePaymentRecord(paymentId: string | null) {
  return useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_RECORD, paymentId],
    queryFn: async () => {
      if (!paymentId) throw new Error('Payment ID required');
      const response = await paymentCollectionData.getPaymentRecord(paymentId);
      return response.data.data;
    },
    enabled: !!paymentId,
  });
}

/**
 * Hook to list payment records with pagination
 */
export function usePaymentRecords(params?: {
  page?: number;
  pageSize?: number;
  studentId?: string;
  benefactorId?: string;
  status?: TPaymentRecordStatus;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: [QUERY_KEYS.PAYMENT_RECORDS, params],
    queryFn: async () => {
      const response = await paymentCollectionData.listPaymentRecords(params);
      return response.data;
    },
    placeholderData: (previousData) => previousData, // Keep previous data while loading
  });
}

// =============================================================================
// Mutation Hooks
// =============================================================================

/**
 * Hook to process a payment collection
 */
export function useProcessPayment() {
  const queryClient = useQueryClient();
  const t = useTranslations('paymentCollection');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (input: TPaymentCollectionInput) => {
      const response = await paymentCollectionData.processPayment(input);
      return response.data;
    },
    onSuccess: (data) => {
      // Show success message
      toast.success(data.message || t('messages.paymentRecorded'));

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PAYMENT_RECORDS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INVOICES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENT_BALANCE] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PAYMENT_COLLECTION_PAYER_INFO],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PAYMENT_COLLECTION_UNPAID_INVOICES],
      });
      // Invalidate student/benefactor data for balance updates
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENT] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.BENEFACTORS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CREDIT_TRANSACTIONS],
      });
    },
    onError: (error: any) => {
      // Don't show toast for 409 Conflict (balance mismatch) errors
      // These are handled by the BlockedTransactionModal in the payment modal
      if (error?.response?.status === 409) {
        return;
      }
      const message =
        error.response?.data?.message ||
        error.message ||
        t('messages.paymentError');
      showError(message, { title: tCommon('error') });
    },
  });
}

/**
 * Hook to void a payment
 */
export function useVoidPayment() {
  const queryClient = useQueryClient();
  const t = useTranslations('paymentCollection');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      paymentId,
      reason,
    }: {
      paymentId: string;
      reason: string;
    }) => {
      const response = await paymentCollectionData.voidPayment(
        paymentId,
        reason
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || t('messages.paymentVoided'));

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PAYMENT_RECORDS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PAYMENT_RECORD] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INVOICES] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENT_BALANCE] });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('messages.voidError');
      showError(message, { title: tCommon('error') });
    },
  });
}
