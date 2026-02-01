import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  bankAccountPresetApiHelper,
  BankAccountPreset,
  BankAccountOption,
  CreateBankAccountPresetRequest,
  UpdateBankAccountPresetRequest,
} from '@/data/api/helper/standalone/bank-account-preset-data';

// ============================================================================
// BANK ACCOUNT PRESET QUERY HOOKS
// ============================================================================

interface UseBankAccountPresetsOptions {
  business_id: string;
}

/**
 * Hook to fetch all bank account presets for a business
 */
export const useBankAccountPresets = (
  options: UseBankAccountPresetsOptions
) => {
  return useQuery<BankAccountPreset[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS, options],
    queryFn: async () => {
      const response = await bankAccountPresetApiHelper.getAll(options);
      return response.data.data;
    },
    enabled: !!options.business_id,
  });
};

/**
 * Hook to fetch all bank account options (company + presets) for dropdown
 * This is the main hook to use in the invoice form
 */
export const useBankAccountOptions = (businessId: string | undefined) => {
  return useQuery<BankAccountOption[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS, businessId],
    queryFn: async () => {
      if (!businessId) throw new Error('Business ID is required');
      const response = await bankAccountPresetApiHelper.getOptions({
        business_id: businessId,
      });
      return response.data.data;
    },
    enabled: !!businessId,
  });
};

/**
 * Hook to fetch a single bank account preset
 */
export const useBankAccountPreset = (
  presetId: string | undefined,
  businessId: string
) => {
  return useQuery<BankAccountPreset, Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESET, presetId, businessId],
    queryFn: async () => {
      if (!presetId) throw new Error('Preset ID is required');
      const response = await bankAccountPresetApiHelper.getById(
        presetId,
        businessId
      );
      return response.data.data;
    },
    enabled: !!presetId && !!businessId,
  });
};

// ============================================================================
// BANK ACCOUNT PRESET MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a bank account preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useCreateBankAccountPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBankAccountPresetRequest) => {
      const response = await bankAccountPresetApiHelper.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS],
      });
    },
  });
};

/**
 * Hook to update a bank account preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateBankAccountPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      data,
    }: {
      presetId: string;
      data: UpdateBankAccountPresetRequest;
    }) => {
      const response = await bankAccountPresetApiHelper.update(presetId, data);
      return response.data;
    },
    onSuccess: (_response, { presetId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESET, presetId],
      });
    },
  });
};

/**
 * Hook to delete a bank account preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useDeleteBankAccountPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      businessId,
    }: {
      presetId: string;
      businessId: string;
    }) => {
      const response = await bankAccountPresetApiHelper.delete(
        presetId,
        businessId
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS],
        refetchType: 'all',
      });
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS],
        refetchType: 'all',
      });
    },
  });
};

/**
 * Hook to set a preset as default
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useSetDefaultBankAccountPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      businessId,
    }: {
      presetId: string;
      businessId: string;
    }) => {
      const response = await bankAccountPresetApiHelper.setDefault(
        presetId,
        businessId
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS],
      });
    },
  });
};
