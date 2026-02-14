import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import {
  senderPresetApiHelper,
  SenderPreset,
  SenderOption,
  CreateSenderPresetRequest,
  UpdateSenderPresetRequest,
} from '@/data/api/helper/standalone/sender-preset-data';

// ============================================================================
// SENDER PRESET QUERY HOOKS
// ============================================================================

interface UseSenderPresetsOptions {
  business_id: string;
}

/**
 * Hook to fetch all sender presets for a business
 */
export const useSenderPresets = (options: UseSenderPresetsOptions) => {
  return useQuery<SenderPreset[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS, options],
    queryFn: async () => {
      const response = await senderPresetApiHelper.getAll(options);
      return response.data.data;
    },
    enabled: !!options.business_id,
  });
};

/**
 * Hook to fetch all sender options (company + presets) for dropdown
 * This is the main hook to use in the invoice form
 */
export const useSenderOptions = (businessId: string | undefined) => {
  return useQuery<SenderOption[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS, businessId],
    queryFn: async () => {
      if (!businessId) throw new Error('Business ID is required');
      const response = await senderPresetApiHelper.getOptions({
        business_id: businessId,
      });
      return response.data.data;
    },
    enabled: !!businessId,
  });
};

/**
 * Hook to fetch a single sender preset
 */
export const useSenderPreset = (
  presetId: string | undefined,
  businessId: string
) => {
  return useQuery<SenderPreset, Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESET, presetId, businessId],
    queryFn: async () => {
      if (!presetId) throw new Error('Preset ID is required');
      const response = await senderPresetApiHelper.getById(
        presetId,
        businessId
      );
      return response.data.data;
    },
    enabled: !!presetId && !!businessId,
  });
};

// ============================================================================
// SENDER PRESET MUTATION HOOKS
// ============================================================================

/**
 * Hook to create a sender preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useCreateSenderPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateSenderPresetRequest) => {
      const response = await senderPresetApiHelper.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS],
      });
    },
  });
};

/**
 * Hook to update a sender preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useUpdateSenderPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      data,
    }: {
      presetId: string;
      data: UpdateSenderPresetRequest;
    }) => {
      const response = await senderPresetApiHelper.update(presetId, data);
      return response.data;
    },
    onSuccess: (_response, { presetId }) => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESET, presetId],
      });
    },
  });
};

/**
 * Hook to delete a sender preset
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useDeleteSenderPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      businessId,
    }: {
      presetId: string;
      businessId: string;
    }) => {
      const response = await senderPresetApiHelper.delete(presetId, businessId);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS],
        refetchType: 'all',
      });
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS],
        refetchType: 'all',
      });
    },
  });
};

/**
 * Hook to set a preset as default
 * Note: Feedback (success/error) should be handled by the calling component
 */
export const useSetDefaultSenderPreset = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      presetId,
      businessId,
    }: {
      presetId: string;
      businessId: string;
    }) => {
      const response = await senderPresetApiHelper.setDefault(
        presetId,
        businessId
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS],
      });
    },
  });
};
