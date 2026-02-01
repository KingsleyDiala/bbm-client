import { accountApi } from '@/utils/api-core';
import type {
  DiscrepancyFilterOptions,
  UpdateDiscrepancyInput,
  ListDiscrepanciesResponse,
  GetDiscrepancyResponse,
  UpdateDiscrepancyResponse,
  TriggerReconciliationResponse,
  ListRunsResponse,
  GetRunResponse,
  DashboardResponse,
  DiscrepancyStatus,
  LedgerEntriesFilterOptions,
  LedgerEntriesResponse,
} from '@/types/reconciliation';

// ============================================================================
// RECONCILIATION API HELPER
// ============================================================================

export const reconciliationApiHelper = {
  // ========================================
  // DASHBOARD
  // ========================================

  /**
   * Get reconciliation dashboard data
   * Includes discrepancy stats and last run info
   */
  getDashboard: async (): Promise<DashboardResponse> => {
    const response = await accountApi.get(
      '/fahrschule/reconciliation/dashboard'
    );
    return response.data;
  },

  // ========================================
  // DISCREPANCIES
  // ========================================

  /**
   * List discrepancies with filtering and pagination
   */
  listDiscrepancies: async (
    options?: DiscrepancyFilterOptions
  ): Promise<ListDiscrepanciesResponse> => {
    const params: Record<string, string | number | undefined> = {};

    if (options?.entityType) params.entityType = options.entityType;
    if (options?.status) params.status = options.status;
    if (options?.startDate) params.startDate = options.startDate;
    if (options?.endDate) params.endDate = options.endDate;
    if (options?.reconciliationRunId)
      params.reconciliationRunId = options.reconciliationRunId;
    if (options?.page) params.page = options.page;
    if (options?.pageSize) params.pageSize = options.pageSize;

    const response = await accountApi.get(
      '/fahrschule/reconciliation/discrepancies',
      { params }
    );
    return response.data;
  },

  /**
   * Get a single discrepancy by ID
   */
  getDiscrepancy: async (id: string): Promise<GetDiscrepancyResponse> => {
    const response = await accountApi.get(
      `/fahrschule/reconciliation/discrepancies/${id}`
    );
    return response.data;
  },

  /**
   * Update discrepancy status (resolve, acknowledge, etc.)
   */
  updateDiscrepancy: async (
    id: string,
    data: UpdateDiscrepancyInput
  ): Promise<UpdateDiscrepancyResponse> => {
    const response = await accountApi.patch(
      `/fahrschule/reconciliation/discrepancies/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Bulk update multiple discrepancies
   */
  bulkUpdateDiscrepancies: async (
    ids: string[],
    status: DiscrepancyStatus,
    resolutionNotes?: string
  ): Promise<{ success: boolean; message: string; updated: number }> => {
    const response = await accountApi.patch(
      '/fahrschule/reconciliation/discrepancies/bulk',
      { ids, status, resolutionNotes }
    );
    return response.data;
  },

  // ========================================
  // RECONCILIATION RUNS
  // ========================================

  /**
   * Trigger a manual reconciliation run
   */
  triggerReconciliation: async (): Promise<TriggerReconciliationResponse> => {
    const response = await accountApi.post('/fahrschule/reconciliation/run');
    return response.data;
  },

  /**
   * List reconciliation runs with pagination
   */
  listRuns: async (options?: {
    page?: number;
    pageSize?: number;
    status?: string;
  }): Promise<ListRunsResponse> => {
    const params: Record<string, string | number | undefined> = {};

    if (options?.page) params.page = options.page;
    if (options?.pageSize) params.pageSize = options.pageSize;
    if (options?.status) params.status = options.status;

    const response = await accountApi.get('/fahrschule/reconciliation/runs', {
      params,
    });
    return response.data;
  },

  /**
   * Get a single reconciliation run by ID
   */
  getRun: async (id: string): Promise<GetRunResponse> => {
    const response = await accountApi.get(
      `/fahrschule/reconciliation/runs/${id}`
    );
    return response.data;
  },

  /**
   * Get run progress (for polling during active run)
   */
  getRunProgress: async (
    id: string
  ): Promise<{
    success: boolean;
    data: {
      status: string;
      entitiesChecked: number;
      discrepanciesFound: number;
      percentComplete: number;
    };
  }> => {
    const response = await accountApi.get(
      `/fahrschule/reconciliation/runs/${id}/progress`
    );
    return response.data;
  },

  // ========================================
  // PENDING COUNT (for badge)
  // ========================================

  /**
   * Get count of pending discrepancies for navigation badge
   */
  getPendingCount: async (): Promise<{
    success: boolean;
    data: { count: number };
  }> => {
    const response = await accountApi.get(
      '/fahrschule/reconciliation/discrepancies/pending-count'
    );
    return response.data;
  },

  // ========================================
  // FINANCIAL LEDGER
  // ========================================

  /**
   * Get ledger entries for a student or benefactor
   * This is the single source of truth for financial history
   */
  getLedgerEntries: async (
    entityType: 'student' | 'benefactor',
    entityId: string,
    options?: LedgerEntriesFilterOptions
  ): Promise<LedgerEntriesResponse> => {
    const params: Record<string, string | number | undefined> = {};

    if (options?.limit) params.limit = options.limit;
    if (options?.offset) params.offset = options.offset;
    if (options?.startDate) params.startDate = options.startDate;
    if (options?.endDate) params.endDate = options.endDate;

    const response = await accountApi.get(
      `/fahrschule/reconciliation/ledger/${entityType}/${entityId}`,
      { params }
    );
    return response.data;
  },
};

export default reconciliationApiHelper;
