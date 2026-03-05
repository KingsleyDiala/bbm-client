/**
 * Notification Preferences Types
 * Types for managing user notification preferences (email, in-app, and push channels)
 */

/** Notification channel type */
export type NotificationChannel = 'email' | 'inapp' | 'push';

/** Notification type keys */
export type NotificationType =
  | 'upcomingLessons'
  | 'lessonConfirmations'
  | 'scheduleChanges'
  | 'platformUpdates';

/** Per-channel notification preferences */
export interface ChannelPreferences {
  /** 24-hour lesson reminders */
  upcomingLessons: boolean;
  /** Booking approved/rejected notifications */
  lessonConfirmations: boolean;
  /** Cancellation/reschedule notifications */
  scheduleChanges: boolean;
  /** System announcement notifications */
  platformUpdates: boolean;
}

/** Full notification preferences structure */
export interface NotificationPreferences {
  /** Master toggle for email notifications */
  emailEnabled: boolean;
  /** Master toggle for in-app notifications (notification center) */
  inappEnabled: boolean;
  /** Master toggle for push notifications (mobile + browser) */
  pushEnabled: boolean;
  /** Email notification preferences per type */
  email: ChannelPreferences;
  /** In-app notification preferences per type */
  inapp: ChannelPreferences;
  /** Push notification preferences per type */
  push: ChannelPreferences;
}

/** Partial update for preferences - supports nested partial updates */
export interface NotificationPreferencesUpdate {
  emailEnabled?: boolean;
  inappEnabled?: boolean;
  pushEnabled?: boolean;
  email?: Partial<ChannelPreferences>;
  inapp?: Partial<ChannelPreferences>;
  push?: Partial<ChannelPreferences>;
}

/** API response wrapper */
export interface NotificationPreferencesResponse {
  success: boolean;
  message?: string;
  data: NotificationPreferences;
}

/** Default preferences for initialization */
export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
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
