import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  paymentRemindersApiHelper,
  TPaymentReminder,
  ReminderType,
  TTrainingInvoice,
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
 * Hook to fetch payment reminders for a specific invoice
 */
export const useInvoiceReminders = (
  invoiceId: string | undefined,
  options?: { enabled?: boolean }
) => {
  const t = useTranslations('creditTransactions');

  return useQuery<TPaymentReminder[], Error>(
    [QUERY_KEYS.PAYMENT_REMINDERS, invoiceId],
    async () => {
      if (!invoiceId) throw new Error('Invoice ID is required');
      const response = await paymentRemindersApiHelper.getByInvoice(invoiceId);
      return response.data.data || [];
    },
    {
      enabled: options?.enabled !== false && !!invoiceId,
      staleTime: 30000, // 30 seconds
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('reminders.errors.fetchFailed')
        );
        console.error('Error fetching payment reminders:', message);
      },
    }
  );
};

/**
 * Hook to fetch all overdue invoices across the school
 * This is visible to all staff members
 */
export const useOverdueInvoices = (options?: {
  enabled?: boolean;
  page?: number;
  limit?: number;
}) => {
  const t = useTranslations('creditTransactions');

  return useQuery<
    {
      invoices: (TTrainingInvoice & {
        reminders: TPaymentReminder[];
        is_booking_restricted: boolean;
      })[];
      pagination: { total: number; page: number; limit: number };
    },
    Error
  >(
    [QUERY_KEYS.OVERDUE_INVOICES, options?.page, options?.limit],
    async () => {
      const response = await paymentRemindersApiHelper.getOverdueInvoices();
      return response.data.data;
    },
    {
      enabled: options?.enabled !== false,
      staleTime: 60000, // 1 minute
      keepPreviousData: true,
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('reminders.errors.fetchOverdueFailed')
        );
        toast.error(message);
        console.error('Error fetching overdue invoices:', message);
      },
    }
  );
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to send a payment reminder for an invoice
 */
export const useSendReminder = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<
    TPaymentReminder,
    Error,
    { invoiceId: string; reminderType: ReminderType; studentId?: string }
  >(
    async ({ invoiceId, reminderType }) => {
      const response = await paymentRemindersApiHelper.send(invoiceId, {
        reminder_type: reminderType,
      });
      return response.data.data;
    },
    {
      onSuccess: (response, { invoiceId, studentId }) => {
        const message = getSuccessMessage(
          response as any,
          t('reminders.success.sent')
        );
        toast.success(message);

        // Invalidate related queries
        queryClient.invalidateQueries([
          QUERY_KEYS.PAYMENT_REMINDERS,
          invoiceId,
        ]);
        queryClient.invalidateQueries([QUERY_KEYS.OVERDUE_INVOICES]);
        if (studentId) {
          queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        }
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('reminders.errors.sendFailed')
        );
        toast.error(message);
        console.error('Error sending payment reminder:', message);
      },
    }
  );
};

/**
 * Hook to clear booking restriction for a student
 * This is visible to all staff members
 */
export const useClearRestriction = () => {
  const t = useTranslations('creditTransactions');
  const queryClient = useQueryClient();

  return useMutation<void, Error, { studentId: string; reason: string }>(
    async ({ studentId }) => {
      await paymentRemindersApiHelper.clearRestriction(studentId);
    },
    {
      onSuccess: (_, { studentId }) => {
        toast.success(t('reminders.success.restrictionCleared'));

        // Invalidate related queries
        queryClient.invalidateQueries([QUERY_KEYS.CAN_BOOK, studentId]);
        queryClient.invalidateQueries([QUERY_KEYS.OVERDUE_INVOICES]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENTS]);
        queryClient.invalidateQueries([QUERY_KEYS.STUDENT, studentId]);
      },
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t('reminders.errors.clearRestrictionFailed')
        );
        toast.error(message);
        console.error('Error clearing booking restriction:', message);
      },
    }
  );
};

/**
 * Hook to check if a student has any booking restrictions due to final notices
 */
export const useStudentRestrictionStatus = (
  studentId: string | undefined,
  options?: { enabled?: boolean }
) => {
  // This uses the existing canBook endpoint which includes restriction info
  return useQuery<{ isRestricted: boolean; reason?: string }, Error>(
    [QUERY_KEYS.CAN_BOOK, studentId, 'restriction'],
    async () => {
      if (!studentId) throw new Error('Student ID is required');
      // The canBook endpoint returns restriction information
      // This hook provides a simplified interface focused on restriction status
      const { creditTransactionApiHelper } = await import(
        '@/data/api/helper/fahrschule/credit-transaction-data'
      );
      const response = await creditTransactionApiHelper.canBook(studentId);
      const data = response.data.data;
      return {
        isRestricted: !data.can_book,
        reason: data.reason,
      };
    },
    {
      enabled: options?.enabled !== false && !!studentId,
      staleTime: 60000, // 1 minute
    }
  );
};
