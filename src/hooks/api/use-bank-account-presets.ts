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

/**
 * Hook to fetch all bank account presets for the business
 */
export const useBankAccountPresets = () => {
  return useQuery<BankAccountPreset[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESETS],
    queryFn: async () => {
      const response = await bankAccountPresetApiHelper.getAll();
      return response.data.data;
    },
  });
};

/**
 * Hook to fetch all bank account options (company + presets) for dropdown
 * This is the main hook to use in the invoice form
 */
export const useBankAccountOptions = () => {
  return useQuery<BankAccountOption[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_OPTIONS],
    queryFn: async () => {
      const response = await bankAccountPresetApiHelper.getOptions();
      return response.data.data;
    },
  });
};

/**
 * Hook to fetch a single bank account preset
 */
export const useBankAccountPreset = (presetId: string | undefined) => {
  return useQuery<BankAccountPreset, Error>({
    queryKey: [QUERY_KEYS.STANDALONE_BANK_ACCOUNT_PRESET, presetId],
    queryFn: async () => {
      if (!presetId) throw new Error('Preset ID is required');
      const response = await bankAccountPresetApiHelper.getById(presetId);
      return response.data.data;
    },
    enabled: !!presetId,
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
    mutationFn: async ({ presetId }: { presetId: string }) => {
      const response = await bankAccountPresetApiHelper.delete(presetId);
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
    mutationFn: async ({ presetId }: { presetId: string }) => {
      const response = await bankAccountPresetApiHelper.setDefault(presetId);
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
