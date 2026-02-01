'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import reconciliationApi from '@/data/api/fs-manager/finSuite/reconciliation-api';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import type {
  DiscrepancyFilterOptions,
  UpdateDiscrepancyInput,
  DiscrepancyStatus,
  ReconciliationDashboardData,
  FinancialDiscrepancy,
  ReconciliationRun,
  PaginationInfo,
  LedgerEntriesFilterOptions,
  FinancialLedgerEntry,
} from '@/types/reconciliation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// DASHBOARD HOOK
// ============================================================================

/**
 * Hook for fetching reconciliation dashboard data
 */
export const useReconciliationDashboard = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_DASHBOARD],
    queryFn: async () => {
      const response = await reconciliationApi.getDashboard();
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });
};

// ============================================================================
// DISCREPANCIES HOOKS
// ============================================================================

/**
 * Hook for fetching discrepancies list with filtering and pagination
 */
export const useDiscrepancies = (options?: DiscrepancyFilterOptions) => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_DISCREPANCIES, options],
    queryFn: async () => {
      const response = await reconciliationApi.listDiscrepancies(options);
      return {
        discrepancies: response.data,
        pagination: response.pagination,
      };
    },
    placeholderData: (previousData) => previousData,
    staleTime: 30 * 1000,
  });
};

/**
 * Hook for fetching a single discrepancy by ID
 */
export const useDiscrepancy = (id: string | undefined) => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_DISCREPANCY, id],
    queryFn: async () => {
      if (!id) throw new Error('Discrepancy ID required');
      const response = await reconciliationApi.getDiscrepancy(id);
      return response.data;
    },
    enabled: !!id,
  });
};

/**
 * Hook for updating a discrepancy (resolve, acknowledge, etc.)
 */
export const useUpdateDiscrepancy = () => {
  const queryClient = useQueryClient();
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateDiscrepancyInput;
    }) => {
      const response = await reconciliationApi.updateDiscrepancy(id, data);
      return response;
    },
    onSuccess: (response) => {
      toast.success(response.message || t('success.discrepancyUpdated'));
      // Invalidate related queries
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_DISCREPANCIES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_DASHBOARD],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_PENDING_COUNT],
      });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('errors.updateDiscrepancyFailed');
      showError(message, { title: tCommon('error') });
    },
  });
};

/**
 * Hook for bulk updating discrepancies
 */
export const useBulkUpdateDiscrepancies = () => {
  const queryClient = useQueryClient();
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  return useMutation({
    mutationFn: async ({
      ids,
      status,
      resolutionNotes,
    }: {
      ids: string[];
      status: DiscrepancyStatus;
      resolutionNotes?: string;
    }) => {
      const response = await reconciliationApi.bulkUpdateDiscrepancies(
        ids,
        status,
        resolutionNotes
      );
      return response;
    },
    onSuccess: (response) => {
      toast.success(
        response.message ||
          t('success.bulkUpdateSuccess', { count: response.updated })
      );
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_DISCREPANCIES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_DASHBOARD],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.RECONCILIATION_PENDING_COUNT],
      });
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('errors.bulkUpdateFailed');
      showError(message, { title: tCommon('error') });
    },
  });
};

// ============================================================================
// RECONCILIATION RUNS HOOKS
// ============================================================================

/**
 * Hook for triggering a manual reconciliation run with progress tracking
 */
export const useTriggerReconciliation = () => {
  const queryClient = useQueryClient();
  const t = useTranslations('reconciliation');
  const [progress, setProgress] = useState<{
    runId: string;
    status: string;
    entitiesChecked: number;
    percentComplete: number;
    discrepanciesFound: number;
  } | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    setProgress(null);
  }, []);

  const { showError } = useFeedbackModal();
  const tCommon = useTranslations('common');

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await reconciliationApi.triggerReconciliation();
      return response;
    },
    onSuccess: (response) => {
      toast.success(response.message || t('success.reconciliationStarted'));

      // Start polling for progress
      const runId = response.data.runId;
      setProgress({
        runId,
        status: 'RUNNING',
        entitiesChecked: 0,
        percentComplete: 0,
        discrepanciesFound: 0,
      });

      // Poll every 2 seconds
      pollingRef.current = setInterval(async () => {
        try {
          const progressResponse =
            await reconciliationApi.getRunProgress(runId);
          const data = progressResponse.data;

          setProgress({
            runId,
            status: data.status,
            entitiesChecked: data.entitiesChecked,
            percentComplete: data.percentComplete,
            discrepanciesFound: data.discrepanciesFound,
          });

          // Stop polling when complete or failed
          if (
            data.status === 'COMPLETED' ||
            data.status === 'COMPLETED_WITH_ERRORS' ||
            data.status === 'FAILED'
          ) {
            stopPolling();

            // Invalidate queries to refresh data
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.RECONCILIATION_DASHBOARD],
            });
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.RECONCILIATION_DISCREPANCIES],
            });
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.RECONCILIATION_RUNS],
            });
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.RECONCILIATION_PENDING_COUNT],
            });

            if (data.status === 'COMPLETED') {
              toast.success(t('success.reconciliationCompleted'));
            } else if (data.status === 'COMPLETED_WITH_ERRORS') {
              toast.success(
                t('success.reconciliationCompletedWithErrors', {
                  count: data.discrepanciesFound,
                })
              );
            } else {
              showError(t('errors.reconciliationFailed'), {
                title: tCommon('error'),
              });
            }
          }
        } catch (error) {
          // If progress fetch fails, stop polling
          stopPolling();
        }
      }, 2000);
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message ||
        error.message ||
        t('errors.triggerReconciliationFailed');
      showError(message, { title: tCommon('error') });
    },
  });

  return {
    ...mutation,
    progress,
    stopPolling,
  };
};

/**
 * Hook for fetching reconciliation runs list
 */
export const useReconciliationRuns = (options?: {
  page?: number;
  pageSize?: number;
  status?: string;
}) => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_RUNS, options],
    queryFn: async () => {
      const response = await reconciliationApi.listRuns(options);
      return {
        runs: response.data,
        pagination: response.pagination,
      };
    },
    placeholderData: (previousData) => previousData,
    staleTime: 30 * 1000,
  });
};

/**
 * Hook for fetching a single reconciliation run
 */
export const useReconciliationRun = (id: string | undefined) => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_RUN, id],
    queryFn: async () => {
      if (!id) throw new Error('Run ID required');
      const response = await reconciliationApi.getRun(id);
      return response.data;
    },
    enabled: !!id,
  });
};

// ============================================================================
// BADGE COUNT HOOK
// ============================================================================

/**
 * Hook for fetching pending discrepancy count (for navigation badge)
 */
export const usePendingDiscrepancyCount = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.RECONCILIATION_PENDING_COUNT],
    queryFn: async () => {
      const response = await reconciliationApi.getPendingCount();
      return response.data.count;
    },
    staleTime: 60 * 1000, // 1 minute
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
};

// ============================================================================
// FINANCIAL LEDGER HOOK
// ============================================================================

/**
 * Hook for fetching ledger entries for a student or benefactor
 * This is the single source of truth for financial transaction history
 */
export const useLedgerEntries = (
  entityType: 'student' | 'benefactor',
  entityId: string | undefined,
  options?: LedgerEntriesFilterOptions
) => {
  return useQuery({
    queryKey: [QUERY_KEYS.LEDGER_ENTRIES, entityType, entityId, options],
    queryFn: async () => {
      if (!entityId) throw new Error('Entity ID required');
      const response = await reconciliationApi.getLedgerEntries(
        entityType,
        entityId,
        options
      );
      return response.data;
    },
    enabled: !!entityId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

// ============================================================================
// EXPORT ALL HOOKS
// ============================================================================

export {
  type DiscrepancyFilterOptions,
  type UpdateDiscrepancyInput,
  type DiscrepancyStatus,
  type ReconciliationDashboardData,
  type FinancialDiscrepancy,
  type ReconciliationRun,
  type PaginationInfo,
  type LedgerEntriesFilterOptions,
  type FinancialLedgerEntry,
};
