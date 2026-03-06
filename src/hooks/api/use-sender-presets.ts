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

/**
 * Hook to fetch all sender presets for the business
 */
export const useSenderPresets = () => {
  return useQuery<SenderPreset[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESETS],
    queryFn: async () => {
      const response = await senderPresetApiHelper.getAll();
      return response.data.data;
    },
  });
};

/**
 * Hook to fetch all sender options (company + presets) for dropdown
 * This is the main hook to use in the invoice form
 */
export const useSenderOptions = () => {
  return useQuery<SenderOption[], Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS],
    queryFn: async () => {
      const response = await senderPresetApiHelper.getOptions();
      return response.data.data;
    },
  });
};

/**
 * Hook to fetch a single sender preset
 */
export const useSenderPreset = (presetId: string | undefined) => {
  return useQuery<SenderPreset, Error>({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_PRESET, presetId],
    queryFn: async () => {
      if (!presetId) throw new Error('Preset ID is required');
      const response = await senderPresetApiHelper.getById(presetId);
      return response.data.data;
    },
    enabled: !!presetId,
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
    mutationFn: async ({ presetId }: { presetId: string }) => {
      const response = await senderPresetApiHelper.delete(presetId);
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
    mutationFn: async ({ presetId }: { presetId: string }) => {
      const response = await senderPresetApiHelper.setDefault(presetId);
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
