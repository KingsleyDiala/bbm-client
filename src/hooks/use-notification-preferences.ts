'use client';

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from '@/data/api/helper/notification-preferences';
import type {
  NotificationPreferences,
  NotificationPreferencesUpdate,
  NotificationType,
} from '@/types/notification-preferences';

// Query keys for React Query
export const NOTIFICATION_PREFERENCE_KEYS = {
  all: ['notification-preferences'] as const,
  preferences: () => [...NOTIFICATION_PREFERENCE_KEYS.all, 'user'] as const,
};

/** Return type for the hook */
export interface UseNotificationPreferencesReturn {
  /** Current notification preferences */
  preferences: NotificationPreferences;
  /** Whether loading initial data */
  isLoading: boolean;
  /** Whether query has errored */
  isError: boolean;
  /** Whether any mutation is in progress */
  isUpdating: boolean;
  /** Error if any */
  error: Error | null;
  /** Refetch preferences from server */
  refetch: () => Promise<void>;
  /** Update preferences with partial data */
  updatePreferences: (data: NotificationPreferencesUpdate) => Promise<void>;
  /** Toggle the master email toggle */
  toggleMasterEmail: () => Promise<void>;
  /** Toggle the master in-app toggle */
  toggleMasterInapp: () => Promise<void>;
  /** Toggle the master push toggle */
  toggleMasterPush: () => Promise<void>;
  /** Update a specific email preference */
  updateEmailPreference: (
    type: NotificationType,
    value: boolean
  ) => Promise<void>;
  /** Update a specific in-app preference */
  updateInappPreference: (
    type: NotificationType,
    value: boolean
  ) => Promise<void>;
  /** Update a specific push preference */
  updatePushPreference: (
    type: NotificationType,
    value: boolean
  ) => Promise<void>;
}

/**
 * Default preferences when no data is available
 */
const DEFAULT_PREFERENCES: NotificationPreferences = {
  emailEnabled: true,
  inappEnabled: true,
  pushEnabled: true,
  email: {
    upcomingLessons: true,
    lessonConfirmations: true,
    scheduleChanges: true,
    platformUpdates: true,
  },
  inapp: {
    upcomingLessons: true,
    lessonConfirmations: true,
    scheduleChanges: true,
    platformUpdates: true,
  },
  push: {
    upcomingLessons: true,
    lessonConfirmations: true,
    scheduleChanges: true,
    platformUpdates: true,
  },
};

/**
 * Hook for managing notification preferences
 *
 * @example
 * ```tsx
 * const {
 *   preferences,
 *   isLoading,
 *   toggleMasterEmail,
 *   toggleMasterInapp,
 *   toggleMasterPush,
 *   updateEmailPreference,
 *   updateInappPreference,
 *   updatePushPreference,
 * } = useNotificationPreferences();
 * ```
 */
export function useNotificationPreferences(): UseNotificationPreferencesReturn {
  const queryClient = useQueryClient();
  const t = useTranslations('common.account.settings.notificationSettings');
  const { showError } = useFeedbackModal();

  // Fetch notification preferences
  const preferencesQuery = useQuery({
    queryKey: NOTIFICATION_PREFERENCE_KEYS.preferences(),
    queryFn: async () => {
      const data = await getNotificationPreferences();
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Update preferences mutation
  const updateMutation = useMutation({
    mutationFn: (data: NotificationPreferencesUpdate) =>
      updateNotificationPreferences(data),
    // Optimistic update
    onMutate: async (newData) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: NOTIFICATION_PREFERENCE_KEYS.preferences(),
      });

      // Snapshot the previous value
      const previousPreferences =
        queryClient.getQueryData<NotificationPreferences>(
          NOTIFICATION_PREFERENCE_KEYS.preferences()
        );

      // Optimistically update the cache
      if (previousPreferences) {
        const updatedPreferences: NotificationPreferences = {
          ...previousPreferences,
          ...(newData.emailEnabled !== undefined && {
            emailEnabled: newData.emailEnabled,
          }),
          ...(newData.inappEnabled !== undefined && {
            inappEnabled: newData.inappEnabled,
          }),
          ...(newData.pushEnabled !== undefined && {
            pushEnabled: newData.pushEnabled,
          }),
          email: {
            ...previousPreferences.email,
            ...(newData.email || {}),
          },
          inapp: {
            ...previousPreferences.inapp,
            ...(newData.inapp || {}),
          },
          push: {
            ...previousPreferences.push,
            ...(newData.push || {}),
          },
        };
        queryClient.setQueryData(
          NOTIFICATION_PREFERENCE_KEYS.preferences(),
          updatedPreferences
        );
      }

      return { previousPreferences };
    },
    onSuccess: () => {
      toast.success(t('saveSuccess'));
    },
    onError: (error: any, _variables, context) => {
      // Rollback on error
      if (context?.previousPreferences) {
        queryClient.setQueryData(
          NOTIFICATION_PREFERENCE_KEYS.preferences(),
          context.previousPreferences
        );
      }
      const message =
        error?.response?.data?.message || error?.message || t('saveError');
      showError(message, { title: t('error') });
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: NOTIFICATION_PREFERENCE_KEYS.preferences(),
      });
    },
  });

  // Get preferences with default fallback
  const preferences = useMemo(
    () => preferencesQuery.data ?? DEFAULT_PREFERENCES,
    [preferencesQuery.data]
  );

  // Stable refetch function
  const { refetch: queryRefetch } = preferencesQuery;
  const refetch = useCallback(async () => {
    await queryRefetch();
  }, [queryRefetch]);

  // Update preferences
  const updatePreferences = useCallback(
    async (data: NotificationPreferencesUpdate) => {
      await updateMutation.mutateAsync(data);
    },
    [updateMutation]
  );

  // Toggle master email switch
  const toggleMasterEmail = useCallback(async () => {
    const newValue = !preferences.emailEnabled;
    await updateMutation.mutateAsync({ emailEnabled: newValue });
  }, [preferences.emailEnabled, updateMutation]);

  // Toggle master in-app switch
  const toggleMasterInapp = useCallback(async () => {
    const newValue = !preferences.inappEnabled;
    await updateMutation.mutateAsync({ inappEnabled: newValue });
  }, [preferences.inappEnabled, updateMutation]);

  // Toggle master push switch
  const toggleMasterPush = useCallback(async () => {
    const newValue = !preferences.pushEnabled;
    await updateMutation.mutateAsync({ pushEnabled: newValue });
  }, [preferences.pushEnabled, updateMutation]);

  // Update a specific email preference
  const updateEmailPreference = useCallback(
    async (type: NotificationType, value: boolean) => {
      await updateMutation.mutateAsync({
        email: { [type]: value },
      });
    },
    [updateMutation]
  );

  // Update a specific in-app preference
  const updateInappPreference = useCallback(
    async (type: NotificationType, value: boolean) => {
      await updateMutation.mutateAsync({
        inapp: { [type]: value },
      });
    },
    [updateMutation]
  );

  // Update a specific push preference
  const updatePushPreference = useCallback(
    async (type: NotificationType, value: boolean) => {
      await updateMutation.mutateAsync({
        push: { [type]: value },
      });
    },
    [updateMutation]
  );

  return {
    preferences,
    isLoading: preferencesQuery.isLoading,
    isError: preferencesQuery.isError,
    isUpdating: updateMutation.isPending,
    error: preferencesQuery.error as Error | null,
    refetch,
    updatePreferences,
    toggleMasterEmail,
    toggleMasterInapp,
    toggleMasterPush,
    updateEmailPreference,
    updateInappPreference,
    updatePushPreference,
  };
}

export default useNotificationPreferences;
