import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  invoiceApiHelper,
  InvoiceStatus,
  VoidInvoiceRequest,
  CreateCreditNoteRequest,
  ListInvoicesResponse,
  GetInvoiceResponse,
  FinalizeInvoiceResponse,
  VoidInvoiceResponse,
  CreateCreditNoteResponse,
} from '@/data/api/helper/fahrschule/invoice-data';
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
 * Hook to fetch all invoices
 */
export const useInvoices = (options?: {
  page?: number;
  limit?: number;
  status?: InvoiceStatus;
  studentId?: string;
}) => {
  return useQuery<ListInvoicesResponse['data'], Error>({
    queryKey: [QUERY_KEYS.INVOICES, options],
    queryFn: async () => {
      const response = await invoiceApiHelper.getAll(options);
      return response.data.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single invoice by ID
 */
export const useInvoice = (invoiceId: string | undefined) => {
  return useQuery<GetInvoiceResponse['data'], Error>({
    queryKey: [QUERY_KEYS.INVOICE, invoiceId],
    queryFn: async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await invoiceApiHelper.getById(invoiceId);
      return response.data.data;
    },
    enabled: !!invoiceId,
  });
};

/**
 * Hook to fetch student invoices
 */
export const useStudentInvoices = (
  studentId: string | undefined,
  options?: {
    page?: number;
    limit?: number;
    status?: InvoiceStatus;
  }
) => {
  return useQuery<ListInvoicesResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STUDENT_INVOICES, studentId, options],
    queryFn: async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response = await invoiceApiHelper.getStudentInvoices(
        studentId,
        options
      );
      return response.data.data;
    },
    enabled: !!studentId,
    placeholderData: (previousData) => previousData,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to finalize an invoice (DRAFT -> SENT)
 */
export const useFinalizeInvoice = () => {
  const t = useTranslations('invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    FinalizeInvoiceResponse,
    Error,
    { invoiceId: string; studentId?: string }
  >({
    mutationFn: async ({ invoiceId }) => {
      const response = await invoiceApiHelper.finalize(invoiceId);
      return response.data;
    },
    onSuccess: (response, { invoiceId, studentId }) => {
      const message = getSuccessMessage(response, t('success.finalized'));
      toast.success(message);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INVOICES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INVOICE, invoiceId],
      });
      if (studentId) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT_INVOICES, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT, studentId],
        });
      }
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.finalizeFailed'));
      showError(message, { title: t('error') });
      console.error('Error finalizing invoice:', message);
    },
  });
};

/**
 * Hook to void an invoice
 */
export const useVoidInvoice = () => {
  const t = useTranslations('invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    VoidInvoiceResponse,
    Error,
    { invoiceId: string; data: VoidInvoiceRequest; studentId?: string }
  >({
    mutationFn: async ({ invoiceId, data }) => {
      const response = await invoiceApiHelper.void(invoiceId, data);
      return response.data;
    },
    onSuccess: (response, { invoiceId, studentId }) => {
      const message = getSuccessMessage(response, t('success.voided'));
      toast.success(message);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INVOICES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INVOICE, invoiceId],
      });
      if (studentId) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT_INVOICES, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT_BALANCE, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CREDIT_TRANSACTIONS, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT, studentId],
        });
      }
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.voidFailed'));
      showError(message, { title: t('error') });
      console.error('Error voiding invoice:', message);
    },
  });
};

/**
 * Hook to create a credit note for an invoice
 */
export const useCreateCreditNote = () => {
  const t = useTranslations('invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    CreateCreditNoteResponse,
    Error,
    { invoiceId: string; data: CreateCreditNoteRequest; studentId?: string }
  >({
    mutationFn: async ({ invoiceId, data }) => {
      const response = await invoiceApiHelper.createCreditNote(invoiceId, data);
      return response.data;
    },
    onSuccess: (response, { invoiceId, studentId }) => {
      const message = getSuccessMessage(
        response,
        t('success.creditNoteCreated')
      );
      toast.success(message);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INVOICES] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INVOICE, invoiceId],
      });
      if (studentId) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT_INVOICES, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT_BALANCE, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.CREDIT_TRANSACTIONS, studentId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.STUDENT, studentId],
        });
      }
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.creditNoteFailed'));
      showError(message, { title: t('error') });
      console.error('Error creating credit note:', message);
    },
  });
};

/**
 * Hook to download invoice PDF
 */
export const useDownloadInvoicePdf = () => {
  const t = useTranslations('invoice');
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { invoiceId: string; filename?: string }>({
    mutationFn: async ({ invoiceId, filename }) => {
      const response = await invoiceApiHelper.getPdf(invoiceId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || `Rechnung-${invoiceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      // PDF download doesn't return a message, so we use the translation
      toast.success(t('success.pdfDownloaded'));
    },
    onError: (error) => {
      // Use API error message if available, fallback to translation
      const message = getErrorMessage(error, t('errors.pdfDownloadFailed'));
      showError(message, { title: t('error') });
      console.error('Error downloading invoice PDF:', message);
    },
  });
};

/**
 * Hook to print invoice PDF
 * Fetches the PDF from API and opens it in browser print dialog
 */
export const usePrintInvoicePdf = () => {
  const t = useTranslations('invoice');
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { invoiceId: string }>({
    mutationFn: async ({ invoiceId }) => {
      const response = await invoiceApiHelper.getPdf(invoiceId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      // Create a hidden iframe to load and print the PDF
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = 'none';
      iframe.src = url;

      document.body.appendChild(iframe);

      // Wait for PDF to load, then trigger print
      iframe.onload = () => {
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();

          // Clean up after print dialog closes
          setTimeout(() => {
            document.body.removeChild(iframe);
            window.URL.revokeObjectURL(url);
          }, 1000);
        }, 500);
      };
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.printFailed'));
      showError(message, { title: t('error') });
      console.error('Error printing invoice PDF:', message);
    },
  });
};
