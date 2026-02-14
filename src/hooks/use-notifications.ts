import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import notificationsApi from '@/data/api/general/notifications-api';
import {
  Notification,
  NotificationFilters,
  NotificationsResponse,
  NotificationStatsResponse,
} from '@/types/notifications';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

// Query keys for React Query
export const NOTIFICATION_KEYS = {
  all: ['notifications'] as const,
  lists: () => [...NOTIFICATION_KEYS.all, 'list'] as const,
  list: (filters?: NotificationFilters) =>
    [...NOTIFICATION_KEYS.lists(), filters] as const,
  details: () => [...NOTIFICATION_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...NOTIFICATION_KEYS.details(), id] as const,
  unreadCount: () => [...NOTIFICATION_KEYS.all, 'unread-count'] as const,
  stats: () => [...NOTIFICATION_KEYS.all, 'stats'] as const,
};

/**
 * Hook to fetch all notifications with filters
 */
export function useNotifications(filters?: NotificationFilters) {
  return useQuery<NotificationsResponse>({
    queryKey: NOTIFICATION_KEYS.list(filters),
    queryFn: async () => {
      const response = await notificationsApi.getAll(filters);
      return response.data;
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Cache for 5 minutes
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/**
 * Hook to fetch unread notification count
 */
export function useUnreadNotificationCount() {
  return useQuery<number>({
    queryKey: NOTIFICATION_KEYS.unreadCount(),
    queryFn: async () => {
      const response = await notificationsApi.getUnreadCount();
      return response.data?.data?.count ?? 0;
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: 30000, // Refetch every 30 seconds
    refetchOnWindowFocus: true,
    retry: 1,
  });
}

/**
 * Hook to fetch a single notification
 */
export function useNotification(id: string, enabled = true) {
  return useQuery<Notification>({
    queryKey: NOTIFICATION_KEYS.detail(id),
    queryFn: async () => {
      const response = await notificationsApi.getOne(id);
      return response.data.data;
    },
    enabled: enabled && !!id,
    retry: 1,
  });
}

/**
 * Hook to fetch notification statistics
 */
export function useNotificationStats() {
  return useQuery<NotificationStatsResponse['data']>({
    queryKey: NOTIFICATION_KEYS.stats(),
    queryFn: async () => {
      const response = await notificationsApi.getStats();
      return response.data.data;
    },
    staleTime: 60000, // Consider data fresh for 1 minute
    retry: 1,
  });
}

/**
 * Hook to mark a notification as read
 */
export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common.notifications');

  return useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(id),
    onSuccess: async () => {
      // Invalidate and refetch notifications
      await queryClient.invalidateQueries({
        queryKey: NOTIFICATION_KEYS.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: NOTIFICATION_KEYS.unreadCount(),
      });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error.message ||
          t('errors.markAsRead'),
        { title: t('error') }
      );
    },
  });
}

/**
 * Hook to mark all notifications as read
 */
export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common.notifications');

  return useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(),
    onSuccess: async () => {
      // Invalidate and refetch notifications
      await queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error.message ||
          t('errors.markAllAsRead'),
        { title: t('error') }
      );
    },
  });
}

/**
 * Hook to archive a notification
 */
export function useArchiveNotification() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common.notifications');

  return useMutation({
    mutationFn: (id: string) => notificationsApi.archive(id),
    onSuccess: () => {
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.stats() });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || error.message || t('errors.archive'),
        { title: t('error') }
      );
    },
  });
}

/**
 * Hook to delete a notification
 */
export function useDeleteNotification() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common.notifications');

  return useMutation({
    mutationFn: (id: string) => notificationsApi.delete(id),
    onSuccess: () => {
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message || error.message || t('errors.delete'),
        { title: t('error') }
      );
    },
  });
}

/**
 * Hook to delete all notifications
 */
export function useDeleteAllNotifications() {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common.notifications');

  return useMutation({
    mutationFn: () => notificationsApi.deleteAll(),
    onSuccess: (response) => {
      toast.success(response.data.message || t('success.deleteAll'));
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error.message ||
          t('errors.deleteAll'),
        { title: t('error') }
      );
    },
  });
}
