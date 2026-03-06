import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  businessApiHelper,
  type Business,
  type InvoiceDefaultsData,
} from '@/data/api/helper/standalone';

// ============================================================
// Query Keys
// ============================================================

export const businessQueryKeys = {
  all: ['business'] as const,
  current: ['business', 'current'] as const,
  invoiceDefaults: ['business', 'current', 'invoice-defaults'] as const,
};

// ============================================================
// Hooks
// ============================================================

/**
 * Hook to fetch business data
 */
export function useBusiness() {
  return useQuery({
    queryKey: businessQueryKeys.current,
    queryFn: () => businessApiHelper.getCurrent(),
    select: (response) => response.data,
  });
}

/**
 * Hook to fetch invoice defaults
 */
export function useInvoiceDefaults() {
  return useQuery({
    queryKey: businessQueryKeys.invoiceDefaults,
    queryFn: () => businessApiHelper.getInvoiceDefaults(),
  });
}

/**
 * Hook to update invoice defaults
 */
export function useUpdateInvoiceDefaults() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: InvoiceDefaultsData) =>
      businessApiHelper.updateInvoiceDefaults(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.current,
      });
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.invoiceDefaults,
      });
    },
  });
}

/**
 * Hook to update business data
 */
export function useUpdateBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: Partial<
        Omit<Business, 'id' | 'created_at' | 'updated_at' | 'invoice_sequence'>
      >
    ) => businessApiHelper.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.current,
      });
    },
  });
}
