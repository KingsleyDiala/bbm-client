import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  customerApiHelper,
  CustomerType,
  CreateCustomerRequest,
  UpdateCustomerRequest,
  ListCustomersResponse,
  GetCustomerResponse,
} from '@/data/api/helper/standalone/customer-data';

// ============================================================================
// QUERY HOOKS
// ============================================================================

interface UseCustomersOptions {
  business_id: string;
  page?: number;
  limit?: number;
  search?: string;
  customer_type?: string; // Supports comma-separated values for multi-select
  status?: string; // Supports comma-separated values for multi-select
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

/**
 * Hook to fetch all customers
 */
export const useCustomers = (options: UseCustomersOptions) => {
  return useQuery<ListCustomersResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS, options],
    queryFn: async () => {
      const response = await customerApiHelper.getAll(options);
      return response.data.data;
    },
    enabled: !!options.business_id,
    placeholderData: (previousData) => previousData,
  });
};

/**
 * Hook to fetch a single customer
 */
export const useCustomer = (
  customerId: string | undefined,
  businessId: string
) => {
  return useQuery<GetCustomerResponse['data'], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId, businessId],
    queryFn: async () => {
      if (!customerId) throw new Error('Customer ID is required');
      const response = await customerApiHelper.getById(customerId, businessId);
      return response.data.data;
    },
    enabled: !!customerId && !!businessId,
  });
};

/**
 * Hook to fetch customer stats
 */
export const useCustomerStats = (
  customerId: string | undefined,
  businessId: string
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId, 'stats'],
    queryFn: async () => {
      if (!customerId) throw new Error('Customer ID is required');
      const response = await customerApiHelper.getStats(customerId, businessId);
      return response.data.data;
    },
    enabled: !!customerId && !!businessId,
  });
};

// ============================================================================
// MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a customer
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useCreateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCustomerRequest) => {
      const response = await customerApiHelper.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
    },
  });
};

/**
 * Hook to update a customer
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerId,
      data,
    }: {
      customerId: string;
      data: UpdateCustomerRequest;
    }) => {
      const response = await customerApiHelper.update(customerId, data);
      return response.data;
    },
    onSuccess: (_response, { customerId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId],
      });
    },
  });
};

/**
 * Hook to delete customer(s) - supports single or bulk delete
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerId,
      businessId,
    }: {
      customerId: string | string[];
      businessId: string;
    }) => {
      const response = await customerApiHelper.delete(customerId, businessId);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
    },
  });
};

/**
 * Hook to import customer from student
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useImportCustomerFromStudent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      businessId,
      studentId,
      includeAddress,
    }: {
      businessId: string;
      studentId: string;
      includeAddress?: boolean;
    }) => {
      const response = await customerApiHelper.importFromStudent({
        business_id: businessId,
        student_id: studentId,
        include_address: includeAddress,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
    },
  });
};

/**
 * Hook to import customer from benefactor
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useImportCustomerFromBenefactor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      businessId,
      benefactorId,
      includeAddress,
    }: {
      businessId: string;
      benefactorId: string;
      includeAddress?: boolean;
    }) => {
      const response = await customerApiHelper.importFromBenefactor({
        business_id: businessId,
        benefactor_id: benefactorId,
        include_address: includeAddress,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
    },
  });
};

// ============================================================================
// CONTACT LINKING HOOKS
// ============================================================================

/**
 * Hook to get a customer's linked contact
 */
export const useCustomerContact = (customerId: string | undefined) => {
  return useQuery({
    queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId, 'contact'],
    queryFn: async () => {
      if (!customerId) throw new Error('Customer ID is required');
      const response = await customerApiHelper.getContact(customerId);
      return response.data.data;
    },
    enabled: !!customerId,
  });
};

/**
 * Hook to link a customer to a contact
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useLinkCustomerContact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerId,
      contactId,
    }: {
      customerId: string;
      contactId: string;
    }) => {
      const response = await customerApiHelper.linkContact(
        customerId,
        contactId
      );
      return response.data;
    },
    onSuccess: (_response, { customerId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId],
      });
      // Also invalidate contacts queries to update linked customers display
      queryClient.invalidateQueries({
        queryKey: ['contacts'],
      });
    },
  });
};

/**
 * Hook to unlink a customer from its contact
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUnlinkCustomerContact = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ customerId }: { customerId: string }) => {
      const response = await customerApiHelper.unlinkContact(customerId);
      return response.data;
    },
    onSuccess: (_response, { customerId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMERS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_CUSTOMER, customerId],
      });
      // Also invalidate contacts queries to update linked customers display
      queryClient.invalidateQueries({
        queryKey: ['contacts'],
      });
    },
  });
};
