'use client';

import { useCallback, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import {
  getActiveSessions,
  revokeSession,
  logoutAllDevices,
} from '@/data/api/helper/session';
import type { ActiveSession } from '@/types/session';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// Query keys for React Query
export const SESSION_KEYS = {
  all: ['sessions'] as const,
  active: () => [...SESSION_KEYS.all, 'active'] as const,
};

/** Return type with session management capabilities */
export interface UseActiveSessionsReturn {
  /** All sessions */
  sessions: ActiveSession[];
  /** Current session (the one making this request) */
  currentSession: ActiveSession | null;
  /** All other sessions (excluding current) */
  otherSessions: ActiveSession[];
  /** Total count of sessions */
  total: number;
  /** Whether loading initial data */
  isLoading: boolean;
  /** Whether fetching data (includes background refetch) */
  isFetching: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch data */
  refetch: () => Promise<void>;
  /** Revoke (end) a session by ID */
  revoke: (sessionId: string) => Promise<void>;
  /** Whether a revoke mutation is in progress */
  isRevoking: boolean;
  /** The ID of the session currently being revoked */
  revokingSessionId: string | null;
  /** Revoke all other sessions */
  revokeAll: () => Promise<void>;
  /** Whether the revoke all mutation is in progress */
  isRevokingAll: boolean;
}

/**
 * Hook for fetching and managing active sessions
 *
 * @example
 * ```tsx
 * const { currentSession, otherSessions, isLoading, revoke, isRevoking } = useActiveSessions();
 *
 * return (
 *   <div>
 *     {currentSession && <SessionCard session={currentSession} isCurrent />}
 *     {otherSessions.map(session => (
 *       <SessionCard
 *         key={session.id}
 *         session={session}
 *         onRevoke={() => revoke(session.id)}
 *         isRevoking={isRevoking && revokingSessionId === session.id}
 *       />
 *     ))}
 *   </div>
 * );
 * ```
 */
export function useActiveSessions(): UseActiveSessionsReturn {
  const queryClient = useQueryClient();
  const t = useTranslations(
    'common.account.settings.passwordSettings.loggedDevices'
  );
  const { showError } = useFeedbackModal();
  const [revokingSessionId, setRevokingSessionId] = useState<string | null>(
    null
  );

  // Fetch active sessions
  const sessionsQuery = useQuery({
    queryKey: SESSION_KEYS.active(),
    queryFn: async () => {
      const data = await getActiveSessions();
      return data;
    },
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    retry: 1,
  });

  // Revoke single session mutation
  const revokeMutation = useMutation({
    mutationFn: (sessionId: string) => revokeSession(sessionId),
    onSuccess: (data) => {
      toast.success(data.message || t('revokeSuccess'));
      // Invalidate session queries to refresh the list
      queryClient.invalidateQueries({ queryKey: SESSION_KEYS.all });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('revokeError'),
        { title: t('error') }
      );
    },
    onSettled: () => {
      setRevokingSessionId(null);
    },
  });

  // Revoke all sessions mutation
  const revokeAllMutation = useMutation({
    mutationFn: () => logoutAllDevices(),
    onSuccess: (data) => {
      toast.success(data.message || t('revokeAllSuccess'));
      // Invalidate session queries to refresh the list
      queryClient.invalidateQueries({ queryKey: SESSION_KEYS.all });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('revokeError'),
        { title: t('error') }
      );
    },
  });

  // Extract sessions array with stable reference
  const sessions = useMemo(
    () => sessionsQuery.data?.sessions ?? [],
    [sessionsQuery.data]
  );

  // Separate current session from others
  const currentSession = useMemo(
    () => sessions.find((s) => s.is_current) ?? null,
    [sessions]
  );

  const otherSessions = useMemo(
    () => sessions.filter((s) => !s.is_current),
    [sessions]
  );

  // Total count
  const total = sessionsQuery.data?.total ?? 0;

  // Stable refetch function
  const refetch = useCallback(async () => {
    await sessionsQuery.refetch();
  }, [sessionsQuery]);

  // Stable revoke function
  const revoke = useCallback(
    async (sessionId: string) => {
      setRevokingSessionId(sessionId);
      await revokeMutation.mutateAsync(sessionId);
    },
    [revokeMutation]
  );

  // Stable revoke all function
  const revokeAll = useCallback(async () => {
    await revokeAllMutation.mutateAsync();
  }, [revokeAllMutation]);

  return {
    sessions,
    currentSession,
    otherSessions,
    total,
    isLoading: sessionsQuery.isLoading,
    isFetching: sessionsQuery.isFetching,
    error: sessionsQuery.error as Error | null,
    refetch,
    revoke,
    isRevoking: revokeMutation.isPending,
    revokingSessionId,
    revokeAll,
    isRevokingAll: revokeAllMutation.isPending,
  };
}

export default useActiveSessions;
