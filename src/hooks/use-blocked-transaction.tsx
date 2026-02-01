'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import BlockedTransactionModal from '@/app/shared/finsuite/reconciliation/blocked-transaction-modal';
import { BlockedTransactionError } from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

interface BlockedTransactionContextValue {
  showBlockedTransaction: (
    error: BlockedTransactionError,
    onRetry?: () => void
  ) => void;
  hideBlockedTransaction: () => void;
  isBlocked: boolean;
}

// ============================================================================
// CONTEXT
// ============================================================================

const BlockedTransactionContext =
  createContext<BlockedTransactionContextValue | null>(null);

// ============================================================================
// PROVIDER
// ============================================================================

export function BlockedTransactionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [error, setError] = useState<BlockedTransactionError | null>(null);
  const [onRetry, setOnRetry] = useState<(() => void) | undefined>(undefined);

  const showBlockedTransaction = useCallback(
    (err: BlockedTransactionError, retry?: () => void) => {
      setError(err);
      setOnRetry(() => retry);
    },
    []
  );

  const hideBlockedTransaction = useCallback(() => {
    setError(null);
    setOnRetry(undefined);
  }, []);

  return (
    <BlockedTransactionContext.Provider
      value={{
        showBlockedTransaction,
        hideBlockedTransaction,
        isBlocked: !!error,
      }}
    >
      {children}
      <BlockedTransactionModal
        isOpen={!!error}
        onClose={hideBlockedTransaction}
        error={error}
        onRetry={onRetry}
      />
    </BlockedTransactionContext.Provider>
  );
}

// ============================================================================
// HOOK
// ============================================================================

export function useBlockedTransaction() {
  const context = useContext(BlockedTransactionContext);

  if (!context) {
    throw new Error(
      'useBlockedTransaction must be used within a BlockedTransactionProvider'
    );
  }

  return context;
}

// ============================================================================
// HELPER FUNCTION
// ============================================================================

/**
 * Parse a reconciliation error response from the API.
 * Use this in mutation error handlers to check if the error is due to a blocked transaction.
 *
 * @example
 * ```tsx
 * const { showBlockedTransaction } = useBlockedTransaction();
 *
 * const mutation = useMutation({
 *   mutationFn: processPayment,
 *   onError: (error) => {
 *     const blockedError = parseBlockedTransactionError(error);
 *     if (blockedError) {
 *       showBlockedTransaction(blockedError);
 *     } else {
 *       toast.error(error.message);
 *     }
 *   },
 * });
 * ```
 */
export function parseBlockedTransactionError(
  error: unknown
): BlockedTransactionError | null {
  // Check if this is an axios error with response data
  const axiosError = error as {
    response?: {
      status?: number;
      data?: {
        code?: string;
        message?: string;
        details?: {
          entityType?: 'student' | 'benefactor';
          entityId?: string;
          stored?: string;
          calculated?: string;
          difference?: string;
          discrepancyId?: string;
          message?: string;
        };
      };
    };
  };

  // Must be a 409 Conflict response
  if (axiosError?.response?.status !== 409) {
    return null;
  }

  const data = axiosError.response.data;
  const details = data?.details;

  // Check if this is a reconciliation block error:
  // 1. Has explicit code 'RECONCILIATION_BLOCK'
  // 2. Message contains 'reconciliation.balanceMismatch' or 'balanceMismatch'
  // 3. Details contain balance-related fields (stored, calculated, difference)
  const isReconciliationBlock =
    data?.code === 'RECONCILIATION_BLOCK' ||
    data?.message?.includes('balanceMismatch') ||
    data?.message?.includes('reconciliation.') ||
    (details?.stored !== undefined &&
      details?.calculated !== undefined &&
      details?.difference !== undefined);

  if (isReconciliationBlock && details) {
    return {
      entityType: details.entityType || 'student',
      entityId: details.entityId || '',
      stored: details.stored || '0',
      calculated: details.calculated || '0',
      difference: details.difference || '0',
      message:
        details.message ||
        data?.message ||
        'Eine finanzielle Abweichung wurde festgestellt.',
      discrepancyId: details.discrepancyId,
    };
  }

  return null;
}
