import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import {
  Notification,
  NotificationFilters,
  NotificationsResponse,
  UnreadCountResponse,
  NotificationStatsResponse,
} from '@/types/notifications';

const api = accountApi;

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const notificationsApiHelper = {
  /**
   * Get all notifications with optional filtering and pagination
   */
  getAll: async (
    filters?: NotificationFilters
  ): Promise<AxiosResponse<NotificationsResponse>> => {
    const params: Record<string, any> = {};

    if (filters?.page !== undefined) params.page = filters.page;
    if (filters?.pageSize !== undefined) params.pageSize = filters.pageSize;
    if (filters?.type) params.type = filters.type;
    if (filters?.priority) params.priority = filters.priority;
    if (filters?.is_read !== undefined) params.is_read = filters.is_read;
    if (filters?.is_archived !== undefined)
      params.is_archived = filters.is_archived;

    return api.get(`/notifications`, params);
  },

  /**
   * Get a single notification by ID
   */
  getOne: async (
    id: string
  ): Promise<AxiosResponse<ApiResponse<Notification>>> => {
    return api.get(`/notifications/${id}`);
  },

  /**
   * Get unread notification count
   */
  getUnreadCount: async (): Promise<AxiosResponse<UnreadCountResponse>> => {
    return api.get(`/notifications/unread-count`);
  },

  /**
   * Get notification statistics
   */
  getStats: async (): Promise<AxiosResponse<NotificationStatsResponse>> => {
    return api.get(`/notifications/stats`);
  },

  /**
   * Mark a single notification as read
   */
  markAsRead: async (
    id: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{ id: string; is_read: boolean; read_at: string }>
    >
  > => {
    return api.patch(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<
    AxiosResponse<ApiResponse<{ count: number }>>
  > => {
    return api.patch(`/notifications/read-all`);
  },

  /**
   * Archive a notification
   */
  archive: async (
    id: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{ id: string; is_archived: boolean; archived_at: string }>
    >
  > => {
    return api.patch(`/notifications/${id}/archive`);
  },

  /**
   * Delete a single notification
   */
  delete: async (id: string): Promise<AxiosResponse<ApiResponse<null>>> => {
    return api.delete(`/notifications/${id}`);
  },

  /**
   * Delete all notifications
   */
  deleteAll: async (): Promise<
    AxiosResponse<ApiResponse<{ count: number }>>
  > => {
    return api.delete(`/notifications`);
  },

  /**
   * Resolve a deletion request — archives ALL related notifications for the account
   * and sends an email to the user informing them of the decision
   */
  resolveDeletionRequest: async (
    accountId: string,
    action: 'approved' | 'rejected',
    rejectionReason?: string
  ): Promise<AxiosResponse<ApiResponse<{ archivedCount: number }>>> => {
    return api.post(`/accounts/resolve-deletion-request`, {
      accountId,
      action,
      ...(rejectionReason ? { rejectionReason } : {}),
    });
  },
};

export default notificationsApiHelper;
