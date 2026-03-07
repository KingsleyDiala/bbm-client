import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import {
  standaloneInvoiceApiHelper,
  StandaloneInvoiceStatus,
  StandaloneInvoiceType,
  CreateStandaloneInvoiceRequest,
  UpdateStandaloneInvoiceRequest,
  VoidInvoiceRequest,
  CreateCreditNoteRequest,
  RecordPaymentRequest,
  AddLineItemRequest,
  UpdateLineItemRequest,
  ListInvoicesResponse,
  GetInvoiceResponse,
} from '@/data/api/helper/standalone/invoice-data';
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
// QUERY HOOKS
// ============================================================================

interface UseStandaloneInvoicesOptions {
  page?: number;
  limit?: number;
  status?: StandaloneInvoiceStatus;
  customer_id?: string;
  invoice_type?: StandaloneInvoiceType;
  from_date?: string;
  to_date?: string;
  search?: string;
}

interface UseStandaloneInvoicesResult {
  invoices: ListInvoicesResponse['data'];
  total: number;
}

/**
 * Hook to fetch all standalone invoices
 */
export const useStandaloneInvoices = (
  options: UseStandaloneInvoicesOptions
) => {
  return useQuery<UseStandaloneInvoicesResult, Error>({
    queryKey: [QUERY_KEYS.STANDALONE_INVOICES, options],
    queryFn: async () => {
      const response = await standaloneInvoiceApiHelper.getAll(options);
      // Backend returns { success, data: [...invoices], total }
      return {
        invoices: response.data.data,
        total: response.data.total,
      };
    },
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single standalone invoice
 */
export const useStandaloneInvoice = (invoiceId: string | undefined) => {
  return useQuery<GetInvoiceResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
    queryFn: async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await standaloneInvoiceApiHelper.getById(invoiceId);
      return response.data.data;
    },
    enabled: !!invoiceId,
  });
};

// ============================================================================
// INVOICE CRUD MUTATIONS
// ============================================================================

/**
 * Hook to create a standalone invoice
 */
export const useCreateStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (data: CreateStandaloneInvoiceRequest) => {
      const response = await standaloneInvoiceApiHelper.create(data);
      return response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(response, t('success.created'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.createFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to update a standalone invoice
 */
export const useUpdateStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      data,
    }: {
      invoiceId: string;
      data: UpdateStandaloneInvoiceRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.update(invoiceId, data);
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.updated'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.updateFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to delete a standalone invoice
 */
export const useDeleteStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ invoiceId }: { invoiceId: string }) => {
      const response = await standaloneInvoiceApiHelper.delete(invoiceId);
      return response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(response, t('success.deleted'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.deleteFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

// ============================================================================
// LIFECYCLE MUTATIONS
// ============================================================================

/**
 * Hook to finalize a standalone invoice
 */
export const useFinalizeStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ invoiceId }: { invoiceId: string }) => {
      const response =
        await standaloneInvoiceApiHelper.finalize(invoiceId);
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.finalized'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.finalizeFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to void a standalone invoice
 */
export const useVoidStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      data,
    }: {
      invoiceId: string;
      data: VoidInvoiceRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.void(invoiceId, data);
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.voided'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.voidFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to create a credit note
 */
export const useCreateStandaloneCreditNote = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      data,
    }: {
      invoiceId: string;
      data: CreateCreditNoteRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.createCreditNote(
        invoiceId,
        data
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(
        response,
        t('success.creditNoteCreated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.creditNoteFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to send invoice by email
 * @param email - Optional custom email address (if not provided, sends to customer's email)
 */
export const useSendStandaloneInvoice = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      email,
    }: {
      invoiceId: string;
      email?: string;
    }) => {
      const response = await standaloneInvoiceApiHelper.sendEmail(
        invoiceId,
        email
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.sent'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.sendFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to resend payment link for an invoice
 */
export const useResendPaymentLink = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const response =
        await standaloneInvoiceApiHelper.resendPaymentLink(invoiceId);
      return response.data;
    },
    onSuccess: (response, invoiceId) => {
      const message = getSuccessMessage(
        response,
        t('paymentLink.resendSuccess')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('paymentLink.resendFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

// ============================================================================
// LINE ITEM MUTATIONS
// ============================================================================

/**
 * Hook to add a line item
 */
export const useAddStandaloneLineItem = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      data,
    }: {
      invoiceId: string;
      data: AddLineItemRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.addLineItem(
        invoiceId,
        data
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.lineItemAdded'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.lineItemAddFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to update a line item
 */
export const useUpdateStandaloneLineItem = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      lineItemId,
      data,
    }: {
      invoiceId: string;
      lineItemId: string;
      data: UpdateLineItemRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.updateLineItem(
        invoiceId,
        lineItemId,
        data
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.lineItemUpdated'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.lineItemUpdateFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to delete a line item
 */
export const useDeleteStandaloneLineItem = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      lineItemId,
    }: {
      invoiceId: string;
      lineItemId: string;
    }) => {
      const response = await standaloneInvoiceApiHelper.deleteLineItem(
        invoiceId,
        lineItemId
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.lineItemDeleted'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.lineItemDeleteFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

// ============================================================================
// PAYMENT MUTATIONS
// ============================================================================

/**
 * Hook to record a payment
 */
export const useRecordStandalonePayment = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      data,
    }: {
      invoiceId: string;
      data: RecordPaymentRequest;
    }) => {
      const response = await standaloneInvoiceApiHelper.recordPayment(
        invoiceId,
        data
      );
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(response, t('success.paymentRecorded'));
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.paymentFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to create a Stripe payment link
 */
export const useCreateStripePaymentLink = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ invoiceId }: { invoiceId: string }) => {
      const response =
        await standaloneInvoiceApiHelper.createStripePaymentLink(invoiceId);
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(
        response,
        t('success.paymentLinkCreated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.paymentLinkFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to create a PayPal order
 */
export const useCreatePayPalOrder = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ invoiceId }: { invoiceId: string }) => {
      const response =
        await standaloneInvoiceApiHelper.createPayPalOrder(invoiceId);
      return response.data;
    },
    onSuccess: (response, { invoiceId }) => {
      const message = getSuccessMessage(
        response,
        t('success.paypalOrderCreated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoiceId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.paypalOrderFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

// ============================================================================
// PDF MUTATIONS
// ============================================================================

/**
 * Hook to download invoice PDF
 */
export const useDownloadStandaloneInvoicePdf = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      invoiceId,
      filename,
    }: {
      invoiceId: string;
      filename?: string;
    }) => {
      const response = await standaloneInvoiceApiHelper.getPdf(invoiceId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      let link: HTMLAnchorElement | null = null;
      try {
        link = document.createElement('a');
        link.href = url;
        link.download = filename || `Rechnung-${invoiceId}.pdf`;
        document.body.appendChild(link);
        link.click();
      } finally {
        if (link && document.body.contains(link)) {
          document.body.removeChild(link);
        }
        window.URL.revokeObjectURL(url);
      }
    },
    onSuccess: () => {
      toast.success(t('success.pdfDownloaded'));
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.pdfDownloadFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to print invoice PDF
 */
export const usePrintStandaloneInvoicePdf = () => {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({ invoiceId }: { invoiceId: string }) => {
      const response = await standaloneInvoiceApiHelper.getPdf(invoiceId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = 'none';
      iframe.src = url;

      // Cleanup function to ensure resources are released
      const cleanup = () => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
        window.URL.revokeObjectURL(url);
      };

      // Set a timeout to cleanup if onload never fires (e.g., blocked popup)
      const cleanupTimeout = setTimeout(cleanup, 30000);

      iframe.onerror = () => {
        clearTimeout(cleanupTimeout);
        cleanup();
      };

      document.body.appendChild(iframe);

      iframe.onload = () => {
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } finally {
            setTimeout(() => {
              clearTimeout(cleanupTimeout);
              cleanup();
            }, 1000);
          }
        }, 500);
      };
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.printFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};
