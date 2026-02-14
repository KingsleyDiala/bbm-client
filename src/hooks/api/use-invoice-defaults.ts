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
  byId: (id: string) => [...businessQueryKeys.all, id] as const,
  invoiceDefaults: (id: string) =>
    [...businessQueryKeys.byId(id), 'invoice-defaults'] as const,
};

// ============================================================
// Hooks
// ============================================================

/**
 * Hook to fetch business data
 */
export function useBusiness(businessId: string) {
  return useQuery({
    queryKey: businessQueryKeys.byId(businessId),
    queryFn: () => businessApiHelper.getById(businessId),
    enabled: !!businessId,
    select: (response) => response.data,
  });
}

/**
 * Hook to fetch invoice defaults
 */
export function useInvoiceDefaults(businessId: string) {
  return useQuery({
    queryKey: businessQueryKeys.invoiceDefaults(businessId),
    queryFn: () => businessApiHelper.getInvoiceDefaults(businessId),
    enabled: !!businessId,
  });
}

/**
 * Hook to update invoice defaults
 */
export function useUpdateInvoiceDefaults() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      businessId,
      data,
    }: {
      businessId: string;
      data: InvoiceDefaultsData;
    }) => businessApiHelper.updateInvoiceDefaults(businessId, data),
    onSuccess: (_, variables) => {
      // Invalidate both the business query and invoice defaults query
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.byId(variables.businessId),
      });
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.invoiceDefaults(variables.businessId),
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
    mutationFn: ({
      businessId,
      data,
    }: {
      businessId: string;
      data: Partial<
        Omit<Business, 'id' | 'created_at' | 'updated_at' | 'invoice_sequence'>
      >;
    }) => businessApiHelper.update(businessId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: businessQueryKeys.byId(variables.businessId),
      });
    },
  });
}
