import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { QUERY_KEYS } from '@/config/query-config';
import {
  recurringApiHelper,
  RecurrenceFrequency,
  RecurringScheduleStatus,
  CreateRecurringScheduleRequest,
  UpdateRecurringScheduleRequest,
  ListRecurringSchedulesResponse,
  GetRecurringScheduleResponse,
} from '@/data/api/helper/standalone/recurring-data';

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

interface UseRecurringSchedulesOptions {
  business_id: string;
  page?: number;
  limit?: number;
  status?: RecurringScheduleStatus;
  customer_id?: string;
  frequency?: RecurrenceFrequency;
  search?: string;
}

/**
 * Hook to fetch all recurring schedules
 */
export const useRecurringSchedules = (
  options: UseRecurringSchedulesOptions
) => {
  return useQuery<ListRecurringSchedulesResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_RECURRING, options],
    queryFn: async () => {
      const response = await recurringApiHelper.getAll(options);
      return response.data.data;
    },
    enabled: !!options.business_id,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single recurring schedule
 */
export const useRecurringSchedule = (
  scheduleId: string | undefined,
  businessId: string
) => {
  return useQuery<GetRecurringScheduleResponse['data'], Error>({
    queryKey: [
      QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE,
      scheduleId,
      businessId,
    ],
    queryFn: async () => {
      if (!scheduleId) throw new Error('Schedule ID is required');
      const response = await recurringApiHelper.getById(scheduleId, businessId);
      return response.data.data;
    },
    enabled: !!scheduleId && !!businessId,
  });
};

// ============================================================================
// CRUD MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a recurring schedule
 */
export const useCreateRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async (data: CreateRecurringScheduleRequest) => {
      const response = await recurringApiHelper.create(data);
      return response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.created')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.createFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to update a recurring schedule
 */
export const useUpdateRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      data,
    }: {
      scheduleId: string;
      data: UpdateRecurringScheduleRequest;
    }) => {
      const response = await recurringApiHelper.update(scheduleId, data);
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.updated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.updateFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to delete a recurring schedule
 */
export const useDeleteRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      businessId,
    }: {
      scheduleId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.delete(scheduleId, businessId);
      return response.data;
    },
    onSuccess: (response) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.deleted')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.deleteFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

// ============================================================================
// LIFECYCLE MUTATION HOOKS
// ============================================================================

/**
 * Hook to pause a recurring schedule
 */
export const usePauseRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      businessId,
    }: {
      scheduleId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.pause(scheduleId, businessId);
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.paused')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('recurring.errors.pauseFailed'));
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to resume a recurring schedule
 */
export const useResumeRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      businessId,
    }: {
      scheduleId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.resume(scheduleId, businessId);
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.resumed')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.resumeFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to cancel a recurring schedule
 */
export const useCancelRecurringSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      businessId,
    }: {
      scheduleId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.cancel(scheduleId, businessId);
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.cancelled')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.cancelFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to manually generate invoice from schedule
 */
export const useGenerateInvoiceFromSchedule = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      businessId,
    }: {
      scheduleId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.generateInvoice(
        scheduleId,
        businessId
      );
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.invoiceGenerated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.generateFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

// ============================================================================
// SCHEDULE ITEM MUTATION HOOKS
// ============================================================================

/**
 * Hook to add an item to a schedule
 */
export const useAddScheduleItem = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      data,
    }: {
      scheduleId: string;
      data: {
        business_id: string;
        product_id?: string;
        description: string;
        quantity: number;
        unit_price: number;
        tax_rate?: number;
        discount_percent?: number;
        sort_order?: number;
      };
    }) => {
      const response = await recurringApiHelper.addItem(scheduleId, data);
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.itemAdded')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.itemAddFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to update a schedule item
 */
export const useUpdateScheduleItem = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      itemId,
      data,
    }: {
      scheduleId: string;
      itemId: string;
      data: {
        business_id: string;
        product_id?: string;
        description?: string;
        quantity?: number;
        unit_price?: number;
        tax_rate?: number;
        discount_percent?: number;
        sort_order?: number;
      };
    }) => {
      const response = await recurringApiHelper.updateItem(
        scheduleId,
        itemId,
        data
      );
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.itemUpdated')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.itemUpdateFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};

/**
 * Hook to delete a schedule item
 */
export const useDeleteScheduleItem = () => {
  const t = useTranslations('standalone-invoice');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      scheduleId,
      itemId,
      businessId,
    }: {
      scheduleId: string;
      itemId: string;
      businessId: string;
    }) => {
      const response = await recurringApiHelper.deleteItem(
        scheduleId,
        itemId,
        businessId
      );
      return response.data;
    },
    onSuccess: (response, { scheduleId }) => {
      const message = getSuccessMessage(
        response,
        t('recurring.success.itemDeleted')
      );
      toast.success(message);
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_RECURRING_SCHEDULE, scheduleId],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        t('recurring.errors.itemDeleteFailed')
      );
      showError(message, { title: t('error') });
    },
  });
};
