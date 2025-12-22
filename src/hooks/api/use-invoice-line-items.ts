import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  invoiceLineItemsApiHelper,
  TInvoiceLineItem,
  CreateInvoiceLineItemRequest,
  UpdateInvoiceLineItemRequest,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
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
 * Hook to fetch line items for a specific invoice
 */
export const useInvoiceLineItems = (
  invoiceId: string | undefined,
  options?: { enabled?: boolean }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TInvoiceLineItem[], Error>(
    [QUERY_KEYS.INVOICE_LINE_ITEMS, invoiceId],
    async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await invoiceLineItemsApiHelper.getAll(invoiceId);
      return response.data.data || [];
    },
    {
      enabled: options?.enabled !== false && !!invoiceId,
      staleTime: 30000, // 30 seconds
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('lineItems.errors.fetchFailed')
        );
        console.error('Error fetching invoice line items:', message);
      },
    }
  );
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to add a line item to an invoice
 */
export const useAddLineItem = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TInvoiceLineItem,
    Error,
    {
      invoiceId: string;
      data: CreateInvoiceLineItemRequest;
      studentId?: string;
    }
  >(
    async ({ invoiceId, data }) => {
      const response = await invoiceLineItemsApiHelper.create(invoiceId, data);
      return response.data.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('lineItems.success.added')
        );
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.INVOICE_LINE_ITEMS,
          invoiceId,
        ]);
        // Invalidate invoices to refresh totals
        queryClient.invalidateQueries([QUERY_KEYS.CREDIT_TRANSACTIONS]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('lineItems.errors.addFailed'));
        toast.error(message);
        console.error('Error adding line item:', message);
      },
    }
  );
};

/**
 * Hook to update a line item
 */
export const useUpdateLineItem = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TInvoiceLineItem,
    Error,
    {
      lineItemId: string;
      data: UpdateInvoiceLineItemRequest;
      invoiceId?: string;
      studentId?: string;
    }
  >(
    async ({ lineItemId, data }) => {
      const response = await invoiceLineItemsApiHelper.update(lineItemId, data);
      return response.data.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('lineItems.success.updated')
        );
        toast.success(message);

        // Invalidate related queries
        if (invoiceId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.INVOICE_LINE_ITEMS,
            invoiceId,
          ]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.CREDIT_TRANSACTIONS]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('lineItems.errors.updateFailed')
        );
        toast.error(message);
        console.error('Error updating line item:', message);
      },
    }
  );
};

/**
 * Hook to delete a line item
 */
export const useDeleteLineItem = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    void,
    Error,
    { lineItemId: string; invoiceId?: string; studentId?: string }
  >(
    async ({ lineItemId }) => {
      await invoiceLineItemsApiHelper.delete(lineItemId);
    },
    {
      onSuccess: (_, { invoiceId, studentId }) => {
        toast.success(t('lineItems.success.deleted'));

        // Invalidate related queries
        if (invoiceId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.INVOICE_LINE_ITEMS,
            invoiceId,
          ]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.CREDIT_TRANSACTIONS]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('lineItems.errors.deleteFailed')
        );
        toast.error(message);
        console.error('Error deleting line item:', message);
      },
    }
  );
};
