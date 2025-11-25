import { AxiosResponse } from 'axios';
import notificationsApiHelper from '../helper/notifications';
import {
  Notification,
  NotificationFilters,
  NotificationsResponse,
  UnreadCountResponse,
  NotificationStatsResponse,
} from '@/types/notifications';

// API Response wrapper
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

const notificationsApi = {
  getAll: (
    filters?: NotificationFilters
  ): Promise<AxiosResponse<NotificationsResponse>> => {
    return notificationsApiHelper.getAll(filters);
  },

  getOne: (id: string): Promise<AxiosResponse<ApiResponse<Notification>>> => {
    return notificationsApiHelper.getOne(id);
  },

  getUnreadCount: (): Promise<AxiosResponse<UnreadCountResponse>> => {
    return notificationsApiHelper.getUnreadCount();
  },

  getStats: (): Promise<AxiosResponse<NotificationStatsResponse>> => {
    return notificationsApiHelper.getStats();
  },

  markAsRead: (
    id: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{ id: string; is_read: boolean; read_at: string }>
    >
  > => {
    return notificationsApiHelper.markAsRead(id);
  },

  markAllAsRead: (): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
    return notificationsApiHelper.markAllAsRead();
  },

  archive: (
    id: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{ id: string; is_archived: boolean; archived_at: string }>
    >
  > => {
    return notificationsApiHelper.archive(id);
  },

  delete: (id: string): Promise<AxiosResponse<ApiResponse<null>>> => {
    return notificationsApiHelper.delete(id);
  },

  deleteAll: (): Promise<AxiosResponse<ApiResponse<{ count: number }>>> => {
    return notificationsApiHelper.deleteAll();
  },
};

export default notificationsApi;
