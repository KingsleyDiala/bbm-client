'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSyncEmailAccount } from './use-email-accounts';
import { QUERY_KEYS } from '@/config/query-config';

interface UseAutoEmailSyncOptions {
  /** Email account ID to sync */
  emailAccountId?: string;
  /** Enable automatic sync (default: true) */
  enabled?: boolean;
  /** Sync interval in milliseconds (default: 5 minutes) */
  intervalMs?: number;
  /** Sync on window focus (default: true) */
  syncOnFocus?: boolean;
  /** Sync on visibility change (default: true) */
  syncOnVisibilityChange?: boolean;
  /** Minimum time between syncs in milliseconds (default: 30 seconds) */
  minSyncIntervalMs?: number;
  /** Show toast notifications for background syncs (default: false) */
  showBackgroundToasts?: boolean;
}

/**
 * Hook for automatic email sync on various triggers:
 * - Window focus
 * - Tab visibility change
 * - Periodic interval
 * - Initial mount
 */
export function useAutoEmailSync({
  emailAccountId,
  enabled = true,
  intervalMs = 5 * 60 * 1000, // 5 minutes
  syncOnFocus = true,
  syncOnVisibilityChange = true,
  minSyncIntervalMs = 30 * 1000, // 30 seconds minimum between syncs
  showBackgroundToasts = false,
}: UseAutoEmailSyncOptions = {}) {
  const queryClient = useQueryClient();
  const syncMutation = useSyncEmailAccount();
  const lastSyncTimeRef = useRef<number>(0);
  const isSyncingRef = useRef<boolean>(false);

  /**
   * Perform sync if enough time has passed since last sync
   * @param silent - If true, don't show toast notifications
   */
  const performSync = useCallback(
    async (silent = false) => {
      if (!emailAccountId || !enabled) return;

      const now = Date.now();
      const timeSinceLastSync = now - lastSyncTimeRef.current;

      // Don't sync if we're already syncing or if not enough time has passed
      if (isSyncingRef.current || timeSinceLastSync < minSyncIntervalMs) {
        return;
      }

      isSyncingRef.current = true;
      lastSyncTimeRef.current = now;

      try {
        // For silent syncs, we just invalidate queries to refetch
        // This is lighter than a full IMAP sync
        if (silent && !showBackgroundToasts) {
          await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAILS] });
          await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.EMAIL_STATS] });
        } else {
          // Full sync via IMAP
          await syncMutation.mutateAsync(emailAccountId);
        }
      } catch (error) {
        // Silently handle errors for background syncs
        console.error('Auto email sync failed:', error);
      } finally {
        isSyncingRef.current = false;
      }
    },
    [emailAccountId, enabled, minSyncIntervalMs, showBackgroundToasts, queryClient, syncMutation]
  );

  /**
   * Trigger a full sync (for manual refresh button)
   */
  const triggerSync = useCallback(() => {
    if (!emailAccountId) return;
    lastSyncTimeRef.current = 0; // Reset to allow immediate sync
    return performSync(false);
  }, [emailAccountId, performSync]);

  // Initial sync on mount
  useEffect(() => {
    if (enabled && emailAccountId) {
      // Perform initial sync with a small delay to avoid blocking render
      const timer = setTimeout(() => {
        performSync(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [enabled, emailAccountId, performSync]);

  // Periodic sync interval
  useEffect(() => {
    if (!enabled || !emailAccountId || intervalMs <= 0) return;

    const intervalId = setInterval(() => {
      performSync(true);
    }, intervalMs);

    return () => clearInterval(intervalId);
  }, [enabled, emailAccountId, intervalMs, performSync]);

  // Window focus sync
  useEffect(() => {
    if (!enabled || !emailAccountId || !syncOnFocus) return;

    const handleFocus = () => {
      performSync(true);
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [enabled, emailAccountId, syncOnFocus, performSync]);

  // Visibility change sync (when tab becomes visible)
  useEffect(() => {
    if (!enabled || !emailAccountId || !syncOnVisibilityChange) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        performSync(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [enabled, emailAccountId, syncOnVisibilityChange, performSync]);

  return {
    /** Manually trigger a sync */
    triggerSync,
    /** Whether a sync is currently in progress */
    isSyncing: syncMutation.isPending,
    /** Last sync timestamp */
    lastSyncTime: lastSyncTimeRef.current,
  };
}

export default useAutoEmailSync;
