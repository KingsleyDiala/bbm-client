import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import {
  retentionApi,
  TRetentionConfig,
  TRetentionConfigUpdate,
  TRetentionConfigChangeLog,
  TRetentionLog,
  TCleanupPreviewItem,
  TCleanupResult,
  TCleanupStatus,
  TRetentionLogStats,
  TRetentionHold,
} from '@/data/api/helper/retention';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
// CONFIGURATION HOOKS
// ============================================================================

/**
 * Hook to fetch all retention configurations
 */
export const useRetentionConfigs = (withStats: boolean = true) => {
  return useQuery<TRetentionConfig[], Error>({
    queryKey: [QUERY_KEYS.RETENTION_CONFIGS, { withStats }],
    queryFn: async () => {
      const response = await retentionApi.getConfigs(withStats);
      return response.data.data || [];
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to fetch a single retention configuration by entity name
 */
export const useRetentionConfig = (
  entityName: string | undefined,
  withStats: boolean = true
) => {
  return useQuery<TRetentionConfig, Error>({
    queryKey: [QUERY_KEYS.RETENTION_CONFIGS, entityName, { withStats }],
    queryFn: async () => {
      if (!entityName) throw new Error('Entity name is required');
      const response = await retentionApi.getConfig(entityName, withStats);
      return response.data.data;
    },
    enabled: !!entityName,
  });
};

/**
 * Hook to update a retention configuration
 */
export const useUpdateRetentionConfig = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TRetentionConfig,
    Error,
    { entityName: string; data: TRetentionConfigUpdate }
  >({
    mutationFn: async ({ entityName, data }) => {
      const response = await retentionApi.updateConfig(entityName, data);
      return response.data.data;
    },
    onSuccess: (_, { entityName }) => {
      toast.success(
        getSuccessMessage(
          { message: t('success.configUpdated') },
          t('success.configUpdated')
        )
      );

      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CONFIGS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CONFIGS, entityName],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.updateConfigFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error updating retention config:', message);
    },
  });
};

/**
 * Hook to fetch retention configuration change history
 */
export const useRetentionConfigHistory = (
  entityName: string | undefined,
  params?: { limit?: number; offset?: number }
) => {
  return useQuery<
    { logs: TRetentionConfigChangeLog[]; total: number },
    Error
  >({
    queryKey: [QUERY_KEYS.RETENTION_CONFIGS, 'history', entityName, params],
    queryFn: async () => {
      if (!entityName) throw new Error('Entity name is required');
      const response = await retentionApi.getConfigHistory(entityName, params);
      return response.data.data;
    },
    enabled: !!entityName,
    staleTime: 30000,
  });
};

// ============================================================================
// CLEANUP JOB HOOKS
// ============================================================================

/**
 * Hook to fetch cleanup job status
 */
export const useCleanupStatus = () => {
  return useQuery<TCleanupStatus, Error>({
    queryKey: [QUERY_KEYS.RETENTION_CLEANUP, 'status'],
    queryFn: async () => {
      const response = await retentionApi.getCleanupStatus();
      return response.data.data;
    },
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refresh every minute
  });
};

/**
 * Hook to fetch cleanup preview
 */
export const useCleanupPreview = () => {
  return useQuery<
    { totalPending: number; entities: TCleanupPreviewItem[] },
    Error
  >({
    queryKey: [QUERY_KEYS.RETENTION_CLEANUP, 'preview'],
    queryFn: async () => {
      const response = await retentionApi.previewCleanup();
      return response.data.data;
    },
    staleTime: 60000, // 1 minute
  });
};

/**
 * Hook to trigger cleanup job
 */
export const useTriggerCleanup = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TCleanupResult, Error>({
    mutationFn: async () => {
      const response = await retentionApi.triggerCleanup();
      return response.data.data;
    },
    onSuccess: (result) => {
      const total = result.totalAnonymized + result.totalPurged;
      toast.success(
        getSuccessMessage(
          {
            message: t('success.cleanupCompleted', {
              count: total,
            }),
          },
          t('success.cleanupCompleted', { count: total })
        )
      );

      // Invalidate all related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CONFIGS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CLEANUP],
      });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.RETENTION_LOGS] });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.cleanupFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error running cleanup:', message);
    },
  });
};

// ============================================================================
// RETENTION LOGS HOOKS
// ============================================================================

/**
 * Hook to fetch retention logs
 */
export const useRetentionLogs = (params?: {
  entityName?: string;
  action?: string;
  limit?: number;
  offset?: number;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery<
    {
      logs: TRetentionLog[];
      pagination: { total: number; limit: number; offset: number };
    },
    Error
  >({
    queryKey: [QUERY_KEYS.RETENTION_LOGS, params],
    queryFn: async () => {
      const response = await retentionApi.getLogs(params);
      return response.data;
    },
    staleTime: 30000, // 30 seconds
  });
};

/**
 * Hook to fetch retention log statistics
 */
export const useRetentionLogStats = (days: number = 30) => {
  return useQuery<TRetentionLogStats, Error>({
    queryKey: [QUERY_KEYS.RETENTION_LOGS, 'stats', days],
    queryFn: async () => {
      const response = await retentionApi.getLogStats(days);
      return response.data.data;
    },
    staleTime: 60000, // 1 minute
  });
};

// ============================================================================
// DELETION HOOKS
// ============================================================================

/**
 * Hook to delete an entity using smart deletion
 */
export const useSmartDelete = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    { entityId: string; entityName: string; action: string; reason?: string },
    Error,
    {
      entityName: string;
      entityId: string;
      options?: { reason?: string; forceSoftDelete?: boolean };
    }
  >({
    mutationFn: async ({ entityName, entityId, options }) => {
      const response = await retentionApi.deleteEntity(
        entityName,
        entityId,
        options
      );
      return response.data.data;
    },
    onSuccess: (result) => {
      const message =
        result.action === 'HARD_DELETED'
          ? t('success.entityHardDeleted')
          : t('success.entitySoftDeleted');
      toast.success(message);

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.RETENTION_LOGS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CONFIGS],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.deleteFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error deleting entity:', message);
    },
  });
};

/**
 * Hook to restore a soft-deleted entity
 */
export const useRestoreEntity = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<void, Error, { entityName: string; entityId: string }>({
    mutationFn: async ({ entityName, entityId }) => {
      await retentionApi.restoreEntity(entityName, entityId);
    },
    onSuccess: () => {
      toast.success(
        getSuccessMessage(
          { message: t('success.entityRestored') },
          t('success.entityRestored')
        )
      );

      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.RETENTION_LOGS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_CONFIGS],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.restoreFailed'));
      showError(message, { title: tCommon('error') });
      console.error('Error restoring entity:', message);
    },
  });
};

// ============================================================================
// LEGAL HOLD HOOKS
// ============================================================================

/**
 * Hook to fetch legal holds
 */
export const useRetentionHolds = (params?: {
  entityName?: string;
  includeReleased?: boolean;
}) => {
  return useQuery<TRetentionHold[], Error>({
    queryKey: [QUERY_KEYS.RETENTION_HOLDS, params],
    queryFn: async () => {
      const response = await retentionApi.getHolds(params);
      return response.data.data || [];
    },
    staleTime: 30000,
  });
};

/**
 * Hook to place a legal hold
 */
export const usePlaceHold = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<
    TRetentionHold,
    Error,
    { entity_name: string; entity_id?: string | null; reason: string; notes?: string }
  >({
    mutationFn: async (data) => {
      const response = await retentionApi.placeHold(data);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('success.holdPlaced'));
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_HOLDS],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.placeHoldFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook to release a legal hold
 */
export const useReleaseHold = () => {
  const t = useTranslations('retention');
  const tCommon = useTranslations('common');
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  return useMutation<TRetentionHold, Error, string>({
    mutationFn: async (holdId) => {
      const response = await retentionApi.releaseHold(holdId);
      return response.data.data;
    },
    onSuccess: () => {
      toast.success(t('success.holdReleased'));
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RETENTION_HOLDS],
      });
    },
    onError: (error) => {
      const message = getErrorMessage(error, t('errors.releaseHoldFailed'));
      showError(message, { title: tCommon('error') });
    },
  });
};
