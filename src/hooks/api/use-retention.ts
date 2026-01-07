import { useQuery, useMutation, useQueryClient } from "react-query";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import {
  retentionApi,
  TRetentionConfig,
  TRetentionConfigUpdate,
  TRetentionLog,
  TCleanupPreviewItem,
  TCleanupResult,
  TCleanupStatus,
  TRetentionLogStats,
} from "@/data/api/helper/retention";
import { QUERY_KEYS } from "@/config/query-config";
import { useTranslations } from "next-intl";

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
  const t = useTranslations("retention");

  return useQuery<TRetentionConfig[], Error>(
    [QUERY_KEYS.RETENTION_CONFIGS, { withStats }],
    async () => {
      const response = await retentionApi.getConfigs(withStats);
      return response.data.data || [];
    },
    {
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchConfigsFailed"));
        toast.error(message);
        console.error("Error fetching retention configs:", message);
      },
    }
  );
};

/**
 * Hook to fetch a single retention configuration by entity name
 */
export const useRetentionConfig = (
  entityName: string | undefined,
  withStats: boolean = true
) => {
  const t = useTranslations("retention");

  return useQuery<TRetentionConfig, Error>(
    [QUERY_KEYS.RETENTION_CONFIGS, entityName, { withStats }],
    async () => {
      if (!entityName) throw new Error("Entity name is required");
      const response = await retentionApi.getConfig(entityName, withStats);
      return response.data.data;
    },
    {
      enabled: !!entityName,
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchConfigFailed"));
        console.error("Error fetching retention config:", message);
      },
    }
  );
};

/**
 * Hook to update a retention configuration
 */
export const useUpdateRetentionConfig = () => {
  const t = useTranslations("retention");
  const queryClient = useQueryClient();

  return useMutation<
    TRetentionConfig,
    Error,
    { entityName: string; data: TRetentionConfigUpdate }
  >(
    async ({ entityName, data }) => {
      const response = await retentionApi.updateConfig(entityName, data);
      return response.data.data;
    },
    {
      onSuccess: (_, { entityName }) => {
        toast.success(
          getSuccessMessage(
            { message: t("success.configUpdated") },
            t("success.configUpdated")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_CONFIGS]);
        queryClient.invalidateQueries([
          QUERY_KEYS.RETENTION_CONFIGS,
          entityName,
        ]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.updateConfigFailed"));
        toast.error(message);
        console.error("Error updating retention config:", message);
      },
    }
  );
};

// ============================================================================
// CLEANUP JOB HOOKS
// ============================================================================

/**
 * Hook to fetch cleanup job status
 */
export const useCleanupStatus = () => {
  const t = useTranslations("retention");

  return useQuery<TCleanupStatus, Error>(
    [QUERY_KEYS.RETENTION_CLEANUP, "status"],
    async () => {
      const response = await retentionApi.getCleanupStatus();
      return response.data.data;
    },
    {
      staleTime: 30000, // 30 seconds
      refetchInterval: 60000, // Refresh every minute
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t("errors.fetchCleanupStatusFailed")
        );
        console.error("Error fetching cleanup status:", message);
      },
    }
  );
};

/**
 * Hook to fetch cleanup preview
 */
export const useCleanupPreview = () => {
  const t = useTranslations("retention");

  return useQuery<{ totalPending: number; entities: TCleanupPreviewItem[] }, Error>(
    [QUERY_KEYS.RETENTION_CLEANUP, "preview"],
    async () => {
      const response = await retentionApi.previewCleanup();
      return response.data.data;
    },
    {
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(
          error,
          t("errors.fetchCleanupPreviewFailed")
        );
        console.error("Error fetching cleanup preview:", message);
      },
    }
  );
};

/**
 * Hook to trigger cleanup job
 */
export const useTriggerCleanup = () => {
  const t = useTranslations("retention");
  const queryClient = useQueryClient();

  return useMutation<TCleanupResult, Error>(
    async () => {
      const response = await retentionApi.triggerCleanup();
      return response.data.data;
    },
    {
      onSuccess: (result) => {
        const total = result.totalAnonymized + result.totalPurged;
        toast.success(
          getSuccessMessage(
            {
              message: t("success.cleanupCompleted", {
                count: total,
              }),
            },
            t("success.cleanupCompleted", { count: total })
          )
        );

        // Invalidate all related queries
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_CONFIGS]);
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_CLEANUP]);
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_LOGS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.cleanupFailed"));
        toast.error(message);
        console.error("Error running cleanup:", message);
      },
    }
  );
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
  const t = useTranslations("retention");

  return useQuery<
    {
      logs: TRetentionLog[];
      pagination: { total: number; limit: number; offset: number };
    },
    Error
  >(
    [QUERY_KEYS.RETENTION_LOGS, params],
    async () => {
      const response = await retentionApi.getLogs(params);
      return response.data;
    },
    {
      staleTime: 30000, // 30 seconds
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchLogsFailed"));
        toast.error(message);
        console.error("Error fetching retention logs:", message);
      },
    }
  );
};

/**
 * Hook to fetch retention log statistics
 */
export const useRetentionLogStats = (days: number = 30) => {
  const t = useTranslations("retention");

  return useQuery<TRetentionLogStats, Error>(
    [QUERY_KEYS.RETENTION_LOGS, "stats", days],
    async () => {
      const response = await retentionApi.getLogStats(days);
      return response.data.data;
    },
    {
      staleTime: 60000, // 1 minute
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.fetchLogStatsFailed"));
        console.error("Error fetching log stats:", message);
      },
    }
  );
};

// ============================================================================
// DELETION HOOKS
// ============================================================================

/**
 * Hook to delete an entity using smart deletion
 */
export const useSmartDelete = () => {
  const t = useTranslations("retention");
  const queryClient = useQueryClient();

  return useMutation<
    { entityId: string; entityName: string; action: string; reason?: string },
    Error,
    {
      entityName: string;
      entityId: string;
      options?: { reason?: string; forceSoftDelete?: boolean };
    }
  >(
    async ({ entityName, entityId, options }) => {
      const response = await retentionApi.deleteEntity(
        entityName,
        entityId,
        options
      );
      return response.data.data;
    },
    {
      onSuccess: (result) => {
        const message =
          result.action === "HARD_DELETED"
            ? t("success.entityHardDeleted")
            : t("success.entitySoftDeleted");
        toast.success(message);

        // Invalidate relevant queries
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_LOGS]);
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_CONFIGS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.deleteFailed"));
        toast.error(message);
        console.error("Error deleting entity:", message);
      },
    }
  );
};

/**
 * Hook to restore a soft-deleted entity
 */
export const useRestoreEntity = () => {
  const t = useTranslations("retention");
  const queryClient = useQueryClient();

  return useMutation<void, Error, { entityName: string; entityId: string }>(
    async ({ entityName, entityId }) => {
      await retentionApi.restoreEntity(entityName, entityId);
    },
    {
      onSuccess: () => {
        toast.success(
          getSuccessMessage(
            { message: t("success.entityRestored") },
            t("success.entityRestored")
          )
        );

        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_LOGS]);
        queryClient.invalidateQueries([QUERY_KEYS.RETENTION_CONFIGS]);
      },
      onError: (error) => {
        const message = getErrorMessage(error, t("errors.restoreFailed"));
        toast.error(message);
        console.error("Error restoring entity:", message);
      },
    }
  );
};
