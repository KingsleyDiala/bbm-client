// Notification system types based on API documentation

export enum NotificationType {
  SYSTEM = 'SYSTEM',
  DOCUMENT = 'DOCUMENT',
  APPOINTMENT = 'APPOINTMENT',
  PAYMENT = 'PAYMENT',
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
  COURSE = 'COURSE',
  EXAM = 'EXAM',
  WARNING = 'WARNING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  INFO = 'INFO',
}

export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface Notification {
  id: string;
  account_id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  entity_type?: string;
  entity_id?: string;
  action_url?: string;
  metadata?: Record<string, any>;
  is_read: boolean;
  read_at?: string;
  is_archived: boolean;
  archived_at?: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface NotificationPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasMore: boolean;
}

export interface NotificationsResponse {
  success: boolean;
  message: string;
  data: {
    notifications: Notification[];
    pagination: NotificationPagination;
  };
}

export interface UnreadCountResponse {
  success: boolean;
  message: string;
  data: {
    count: number;
  };
}

export interface NotificationStatsResponse {
  success: boolean;
  message: string;
  data: {
    totalNotifications: number;
    unreadNotifications: number;
    archivedNotifications: number;
    byType: Array<{ type: NotificationType; count: number }>;
    byPriority: Array<{ priority: NotificationPriority; count: number }>;
  };
}

export interface NotificationFilters {
  page?: number;
  pageSize?: number;
  type?: NotificationType;
  priority?: NotificationPriority;
  is_read?: boolean;
  is_archived?: boolean;
}
