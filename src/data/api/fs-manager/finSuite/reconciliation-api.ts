import { reconciliationApiHelper } from '@/data/api/helper/fahrschule/reconciliation-data';
import type {
  DiscrepancyFilterOptions,
  UpdateDiscrepancyInput,
  DiscrepancyStatus,
  LedgerEntriesFilterOptions,
} from '@/types/reconciliation';

/**
 * Financial Reconciliation API
 *
 * Provides access to the reconciliation system for:
 * - Dashboard statistics
 * - Discrepancy management
 * - Reconciliation run history
 */
const reconciliationApi = {
  // Dashboard
  getDashboard: () => reconciliationApiHelper.getDashboard(),

  // Discrepancies
  listDiscrepancies: (options?: DiscrepancyFilterOptions) =>
    reconciliationApiHelper.listDiscrepancies(options),

  getDiscrepancy: (id: string) => reconciliationApiHelper.getDiscrepancy(id),

  updateDiscrepancy: (id: string, data: UpdateDiscrepancyInput) =>
    reconciliationApiHelper.updateDiscrepancy(id, data),

  bulkUpdateDiscrepancies: (
    ids: string[],
    status: DiscrepancyStatus,
    resolutionNotes?: string
  ) =>
    reconciliationApiHelper.bulkUpdateDiscrepancies(
      ids,
      status,
      resolutionNotes
    ),

  // Reconciliation Runs
  triggerReconciliation: () => reconciliationApiHelper.triggerReconciliation(),

  listRuns: (options?: { page?: number; pageSize?: number; status?: string }) =>
    reconciliationApiHelper.listRuns(options),

  getRun: (id: string) => reconciliationApiHelper.getRun(id),

  getRunProgress: (id: string) => reconciliationApiHelper.getRunProgress(id),

  // Badge count
  getPendingCount: () => reconciliationApiHelper.getPendingCount(),

  // Financial Ledger
  getLedgerEntries: (
    entityType: 'student' | 'benefactor',
    entityId: string,
    options?: LedgerEntriesFilterOptions
  ) => reconciliationApiHelper.getLedgerEntries(entityType, entityId, options),
};

export default reconciliationApi;
