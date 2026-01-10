import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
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
  const t = useTranslations('invoice');

  return useQuery<ListInvoicesResponse['data'], Error>(
    [QUERY_KEYS.INVOICES, options],
    async () => {
      const response = await invoiceApiHelper.getAll(options);
      return response.data.data;
    },
    {
      keepPreviousData: true,
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error fetching invoices:', message);
      },
    }
  );
};

/**
 * Hook to fetch a single invoice by ID
 */
export const useInvoice = (invoiceId: string | undefined) => {
  const t = useTranslations('invoice');

  return useQuery<GetInvoiceResponse['data'], Error>(
    [QUERY_KEYS.INVOICE, invoiceId],
    async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await invoiceApiHelper.getById(invoiceId);
      return response.data.data;
    },
    {
      enabled: !!invoiceId,
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error fetching invoice:', message);
      },
    }
  );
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
  const t = useTranslations('invoice');

  return useQuery<ListInvoicesResponse['data'], Error>(
    [QUERY_KEYS.STUDENT_INVOICES, studentId, options],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response = await invoiceApiHelper.getStudentInvoices(
        studentId,
        options
      );
      return response.data.data;
    },
    {
      enabled: !!studentId,
      keepPreviousData: true,
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error fetching student invoices:', message);
      },
    }
  );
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

  return useMutation<
    FinalizeInvoiceResponse,
    Error,
    { invoiceId: string; studentId?: string }
  >(
    async ({ invoiceId }) => {
      const response = await invoiceApiHelper.finalize(invoiceId);
      return response.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(response, t('success.finalized'));
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.INVOICES]);
        queryClient.invalidateQueries([QUERY_KEYS.INVOICE, invoiceId]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_INVOICES,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.finalizeFailed'));
        toast.error(message);
        console.error('Error finalizing invoice:', message);
      },
    }
  );
};

/**
 * Hook to void an invoice
 */
export const useVoidInvoice = () => {
  const t = useTranslations('invoice');
  const queryClient = useQueryClient();

  return useMutation<
    VoidInvoiceResponse,
    Error,
    { invoiceId: string; data: VoidInvoiceRequest; studentId?: string }
  >(
    async ({ invoiceId, data }) => {
      const response = await invoiceApiHelper.void(invoiceId, data);
      return response.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(response, t('success.voided'));
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.INVOICES]);
        queryClient.invalidateQueries([QUERY_KEYS.INVOICE, invoiceId]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_INVOICES,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.voidFailed'));
        toast.error(message);
        console.error('Error voiding invoice:', message);
      },
    }
  );
};

/**
 * Hook to create a credit note for an invoice
 */
export const useCreateCreditNote = () => {
  const t = useTranslations('invoice');
  const queryClient = useQueryClient();

  return useMutation<
    CreateCreditNoteResponse,
    Error,
    { invoiceId: string; data: CreateCreditNoteRequest; studentId?: string }
  >(
    async ({ invoiceId, data }) => {
      const response = await invoiceApiHelper.createCreditNote(invoiceId, data);
      return response.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(
          response,
          t('success.creditNoteCreated')
        );
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.INVOICES]);
        queryClient.invalidateQueries([QUERY_KEYS.INVOICE, invoiceId]);
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_INVOICES,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.creditNoteFailed'));
        toast.error(message);
        console.error('Error creating credit note:', message);
      },
    }
  );
};

/**
 * Hook to download invoice PDF
 */
export const useDownloadInvoicePdf = () => {
  const t = useTranslations('invoice');

  return useMutation<void, Error, { invoiceId: string; filename?: string }>(
    async ({ invoiceId, filename }) => {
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
    {
      onSuccess: () => {
        // PDF download doesn't return a message, so we use the translation
        toast.success(t('success.pdfDownloaded'));
      },
      onError: (error) => {
        // Use API error message if available, fallback to translation
        const message = getErrorMessage(error, t('errors.pdfDownloadFailed'));
        toast.error(message);
        console.error('Error downloading invoice PDF:', message);
      },
    }
  );
};
