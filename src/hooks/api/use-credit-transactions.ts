import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  creditTransactionApiHelper,
  TCreditTransaction,
  CreditTransactionType,
  TopUpRequest,
  DeductRequest,
  RefundRequest,
  InvoicePaymentRequest,
  StudentBalanceResponse,
  CanBookResponse,
  TransactionsResponse,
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
 * Hook to fetch student balance
 */
export const useStudentBalance = (studentId: string | undefined) => {
  const t = useTranslations('creditTransactions');

  return useQuery<StudentBalanceResponse['data'], Error>(
    [QUERY_KEYS.STUDENT_BALANCE, studentId],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response =
        await creditTransactionApiHelper.getStudentBalance(studentId);
      return response.data.data;
    },
    {
      enabled: !!studentId,
      staleTime: 30000, // 30 seconds
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error fetching student balance:', message);
      },
    }
  );
};

/**
 * Hook to check if a student can book appointments
 */
export const useCanBook = (
  studentId: string | undefined,
  options?: { enabled?: boolean }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<CanBookResponse['data'], Error>(
    [QUERY_KEYS.CAN_BOOK, studentId],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response = await creditTransactionApiHelper.canBook(studentId);
      return response.data.data;
    },
    {
      enabled: options?.enabled !== false && !!studentId,
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        console.error('Error checking booking eligibility:', message);
      },
    }
  );
};

/**
 * Hook to fetch student transactions with pagination and filters
 */
export const useStudentTransactions = (
  studentId: string | undefined,
  options?: {
    page?: number;
    limit?: number;
    type?: CreditTransactionType;
    startDate?: string;
    endDate?: string;
  }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TransactionsResponse['data'], Error>(
    [QUERY_KEYS.CREDIT_TRANSACTIONS, studentId, options],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      const response = await creditTransactionApiHelper.getStudentTransactions(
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
        toast.error(message);
        console.error('Error fetching transactions:', message);
      },
    }
  );
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to add credit to a student's account (top-up)
 */
export const useTopUp = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TCreditTransaction,
    Error,
    { studentId: string; data: TopUpRequest }
  >(
    async ({ studentId, data }) => {
      const response = await creditTransactionApiHelper.topUp(studentId, data);
      return response.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(response as any, t('topUp.success'));
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_BALANCE, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.CREDIT_TRANSACTIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.topUpFailed'));
        toast.error(message);
        console.error('Error adding credit:', message);
      },
    }
  );
};

/**
 * Hook to deduct from a student's account (charge)
 */
export const useDeduct = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TCreditTransaction,
    Error,
    { studentId: string; data: DeductRequest }
  >(
    async ({ studentId, data }) => {
      const response = await creditTransactionApiHelper.deduct(studentId, data);
      return response.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(response as any, t('deduct.success'));
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_BALANCE, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.CREDIT_TRANSACTIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.deductFailed'));
        toast.error(message);
        console.error('Error deducting amount:', message);
      },
    }
  );
};

/**
 * Hook to refund a transaction
 */
export const useRefund = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TCreditTransaction,
    Error,
    { transactionId: string; studentId: string; data: RefundRequest }
  >(
    async ({ transactionId, data }) => {
      const response = await creditTransactionApiHelper.refund(
        transactionId,
        data
      );
      return response.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(response as any, t('refund.success'));
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT_BALANCE, studentId]);
        queryClient.invalidateQueries([
          QUERY_KEYS.CREDIT_TRANSACTIONS,
          studentId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.refundFailed'));
        toast.error(message);
        console.error('Error processing refund:', message);
      },
    }
  );
};

/**
 * Hook to record a payment against an invoice
 */
export const useRecordInvoicePayment = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    { invoice: any; transaction: TCreditTransaction },
    Error,
    { invoiceId: string; studentId?: string; data: InvoicePaymentRequest }
  >(
    async ({ invoiceId, data }) => {
      const response = await creditTransactionApiHelper.recordInvoicePayment(
        invoiceId,
        data
      );
      return response.data;
    },
    {
      onSuccess: (response, { studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('success.transactionCreated')
        );
        toast.success(message);

        // Invalidate related queries
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error recording invoice payment:', message);
      },
    }
  );
};

// ============================================================================
// LEGACY HOOKS (for backward compatibility during migration)
// ============================================================================

/**
 * Hook to fetch all credit transactions (legacy)
 * @deprecated Use useStudentTransactions instead
 */
export const useCreditTransactions = (studentId: string | undefined) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TCreditTransaction[], Error>(
    [QUERY_KEYS.CREDIT_TRANSACTIONS, studentId, 'legacy'],
    async () => {
      if (!studentId) return [];
      const response =
        await creditTransactionApiHelper.getStudentTransactions(studentId);
      return response.data.data?.transactions || [];
    },
    {
      enabled: !!studentId,
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error fetching credit transactions:', message);
      },
    }
  );
};

/**
 * Hook to create a credit transaction
 * Used for top-up with payment method and email options
 */
export const useCreateCreditTransaction = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<TCreditTransaction, Error, any>(
    async (data) => {
      const response = await creditTransactionApiHelper.create(data);
      return response.data;
    },
    {
      onSuccess: (response, variables) => {
        const message = getSuccessMessage(
          response as any,
          t('success.transactionCreated')
        );
        toast.success(message);

        const studentId = variables.student_id;
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error creating credit transaction:', message);
      },
    }
  );
};

/**
 * Hook to update a credit transaction
 */
export const useUpdateCreditTransaction = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<TCreditTransaction, Error, { id: string; data: any }>(
    async ({ id, data }) => {
      const response = await creditTransactionApiHelper.update(id, data);
      return response.data;
    },
    {
      onSuccess: (response, { data }) => {
        const message = getSuccessMessage(
          response as any,
          t('success.balanceUpdated')
        );
        toast.success(message);

        const studentId = data.student_id;
        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
          queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error updating credit transaction:', message);
      },
    }
  );
};

/**
 * Hook to delete credit transactions (legacy)
 */
export const useDeleteCreditTransaction = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<void, Error, { ids: string[]; studentId?: string }>(
    async ({ ids }) => {
      await creditTransactionApiHelper.delete(ids);
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(t('success.transactionCreated'));

        if (studentId) {
          queryClient.invalidateQueries([
            QUERY_KEYS.CREDIT_TRANSACTIONS,
            studentId,
          ]);
          queryClient.invalidateQueries([
            QUERY_KEYS.STUDENT_BALANCE,
            studentId,
          ]);
          queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        }
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t('errors.fetchFailed'));
        toast.error(message);
        console.error('Error deleting credit transactions:', message);
      },
    }
  );
};
