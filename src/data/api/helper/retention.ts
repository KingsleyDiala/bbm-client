import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

// ============================================================================
// Types
// ============================================================================

export type TRetentionConfig = {
  id: string;
  entity_name: string;
  display_name: string;
  category: string;
  soft_delete_days: number;
  archive_days: number | null;
  min_retention_days: number;
  legal_basis: string | null;
  allow_hard_delete: boolean;
  requires_anonymization: boolean;
  delete_permission: string | null;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
  // Stats (when withStats=true)
  pending_deletion_count?: number;
  last_cleanup_date?: string | null;
};

export type TRetentionConfigUpdate = {
  soft_delete_days?: number;
  archive_days?: number | null;
  allow_hard_delete?: boolean;
  requires_anonymization?: boolean;
  delete_permission?: string | null;
};

export type TRetentionLog = {
  id: string;
  entity_name: string;
  entity_id: string;
  action:
    | 'SOFT_DELETED'
    | 'HARD_DELETED'
    | 'ANONYMIZED'
    | 'RESTORED'
    | 'PURGED';
  deleted_at: string;
  purged_at: string | null;
  retention_days: number;
  metadata: Record<string, unknown> | null;
  deleted_by: string;
  created_at: string;
};

export type TCleanupPreviewItem = {
  entityName: string;
  displayName: string;
  pendingCount: number;
  oldestRecord: string | null;
};

export type TCleanupResult = {
  totalAnonymized: number;
  totalPurged: number;
  totalSkipped: number;
  totalErrors: number;
  entityStats: Array<{
    entityName: string;
    anonymized: number;
    purged: number;
    skipped: number;
    errors: number;
  }>;
};

export type TCleanupStatus = {
  jobName: string;
  isScheduled: boolean;
  isRunning: boolean;
  schedule: string;
  scheduleDescription: string;
  timezone: string;
  lastRunAt: string | null;
  nextRunAt: string | null;
  lastRunResult?: {
    success: boolean;
    durationMs: number;
    error?: string;
    summary?: Record<string, unknown>;
  };
  consecutiveFailures: number;
};

export type TDeletionPreview = {
  wouldHardDelete: boolean;
  hasMutations: boolean;
  retentionDays: number;
  requiresAnonymization: boolean;
  canDelete: boolean;
};

export type TDeletionResult = {
  entityId: string;
  entityName: string;
  action: 'HARD_DELETED' | 'SOFT_DELETED' | 'BLOCKED';
  reason?: string;
  relatedRecordsCount?: number;
  retentionDays?: number;
};

export type TRetentionLogStats = {
  period: { days: number; since: string };
  byAction: Record<string, number>;
  byEntity: Record<string, number>;
  pendingDeletion: number;
};

export type TRetentionConfigChangeLog = {
  id: string;
  action: string;
  created_at: string;
  account_id: string;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
};

export type TRetentionHold = {
  id: string;
  entity_name: string;
  entity_id: string | null;
  reason: string;
  notes: string | null;
  placed_by: string;
  placed_at: string;
  released_at: string | null;
  released_by: string | null;
};

// API Response types
type TApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

type TPaginatedResponse<T> = {
  success: boolean;
  message: string;
  data: {
    logs: T[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
    };
  };
};

// ============================================================================
// API Client
// ============================================================================

const BASE_URL = '/admin/retention';

export const retentionApi = {
  // ============================================================================
  // Configuration Endpoints
  // ============================================================================

  /**
   * Get all retention configurations
   */
  getConfigs: async (
    withStats: boolean = false
  ): Promise<AxiosResponse<TApiResponse<TRetentionConfig[]>>> => {
    return accountApi.get(`${BASE_URL}/configs`, { withStats });
  },

  /**
   * Get retention configuration for a specific entity
   */
  getConfig: async (
    entityName: string,
    withStats: boolean = false
  ): Promise<AxiosResponse<TApiResponse<TRetentionConfig>>> => {
    return accountApi.get(`${BASE_URL}/configs/${entityName}`, { withStats });
  },

  /**
   * Update retention configuration for an entity
   */
  updateConfig: async (
    entityName: string,
    data: TRetentionConfigUpdate
  ): Promise<AxiosResponse<TApiResponse<TRetentionConfig>>> => {
    return accountApi.put(`${BASE_URL}/configs/${entityName}`, data);
  },

  /**
   * Get change history for a retention configuration
   */
  getConfigHistory: async (
    entityName: string,
    params?: { limit?: number; offset?: number }
  ): Promise<
    AxiosResponse<
      TApiResponse<{
        logs: TRetentionConfigChangeLog[];
        total: number;
      }>
    >
  > => {
    return accountApi.get(`${BASE_URL}/configs/${entityName}/history`, params);
  },

  // ============================================================================
  // Deletion Endpoints
  // ============================================================================

  /**
   * Preview what would happen if an entity is deleted
   */
  previewDeletion: async (
    entityName: string,
    entityId: string
  ): Promise<AxiosResponse<TApiResponse<TDeletionPreview>>> => {
    return accountApi.get(`${BASE_URL}/preview/${entityName}/${entityId}`);
  },

  /**
   * Smart delete a single entity
   */
  deleteEntity: async (
    entityName: string,
    entityId: string,
    options?: { reason?: string; forceSoftDelete?: boolean }
  ): Promise<AxiosResponse<TApiResponse<TDeletionResult>>> => {
    return accountApi.delete(`${BASE_URL}/${entityName}/${entityId}`, {
      data: options,
    });
  },

  /**
   * Smart delete multiple entities
   */
  deleteEntities: async (
    entityName: string,
    ids: string[],
    options?: { reason?: string; forceSoftDelete?: boolean }
  ): Promise<
    AxiosResponse<
      TApiResponse<{
        summary: { hardDeleted: number; softDeleted: number; blocked: number };
        results: TDeletionResult[];
      }>
    >
  > => {
    return accountApi.delete(`${BASE_URL}/${entityName}`, {
      data: { ids, ...options },
    });
  },

  /**
   * Restore a soft-deleted entity
   */
  restoreEntity: async (
    entityName: string,
    entityId: string
  ): Promise<AxiosResponse<TApiResponse<void>>> => {
    return accountApi.post(`${BASE_URL}/${entityName}/${entityId}/restore`);
  },

  // ============================================================================
  // Cleanup Job Endpoints
  // ============================================================================

  /**
   * Get cleanup job status
   */
  getCleanupStatus: async (): Promise<
    AxiosResponse<TApiResponse<TCleanupStatus>>
  > => {
    return accountApi.get(`${BASE_URL}/cleanup/status`);
  },

  /**
   * Preview what would be cleaned up (dry run)
   */
  previewCleanup: async (): Promise<
    AxiosResponse<
      TApiResponse<{ totalPending: number; entities: TCleanupPreviewItem[] }>
    >
  > => {
    return accountApi.get(`${BASE_URL}/cleanup/preview`);
  },

  /**
   * Manually trigger cleanup job
   */
  triggerCleanup: async (): Promise<
    AxiosResponse<TApiResponse<TCleanupResult>>
  > => {
    return accountApi.post(`${BASE_URL}/cleanup/run`);
  },

  // ============================================================================
  // Retention Logs Endpoints
  // ============================================================================

  /**
   * Get retention logs with filtering
   */
  getLogs: async (params?: {
    entityName?: string;
    action?: string;
    limit?: number;
    offset?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<TPaginatedResponse<TRetentionLog>> => {
    const response = await accountApi.get(`${BASE_URL}/logs`, params);
    return response.data;
  },

  /**
   * Get retention log statistics
   */
  getLogStats: async (
    days: number = 30
  ): Promise<AxiosResponse<TApiResponse<TRetentionLogStats>>> => {
    return accountApi.get(`${BASE_URL}/logs/stats`, { days });
  },

  // ============================================================================
  // Legal Hold Endpoints
  // ============================================================================

  /**
   * Get legal holds
   */
  getHolds: async (params?: {
    entityName?: string;
    includeReleased?: boolean;
  }): Promise<AxiosResponse<TApiResponse<TRetentionHold[]>>> => {
    return accountApi.get(`${BASE_URL}/holds`, params);
  },

  /**
   * Place a legal hold
   */
  placeHold: async (data: {
    entity_name: string;
    entity_id?: string | null;
    reason: string;
    notes?: string;
  }): Promise<AxiosResponse<TApiResponse<TRetentionHold>>> => {
    return accountApi.post(`${BASE_URL}/holds`, data);
  },

  /**
   * Release a legal hold
   */
  releaseHold: async (
    holdId: string
  ): Promise<AxiosResponse<TApiResponse<TRetentionHold>>> => {
    return accountApi.post(`${BASE_URL}/holds/${holdId}/release`);
  },
};
