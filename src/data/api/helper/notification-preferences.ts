/**
 * Notification Preferences API Helper
 * API functions for managing user notification preferences
 */

import { accountApi } from '@/utils/api-core';
import type {
  NotificationPreferences,
  NotificationPreferencesUpdate,
  NotificationPreferencesResponse,
} from '@/types/notification-preferences';

/**
 * Get notification preferences for the current user
 * Returns defaults if no preferences have been set
 */
export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const response = await accountApi.get('/accounts/notification-preferences');
  return (response.data as NotificationPreferencesResponse).data;
}

/**
 * Update notification preferences for the current user
 * Supports partial updates - only send the fields you want to change
 */
export async function updateNotificationPreferences(
  data: NotificationPreferencesUpdate
): Promise<NotificationPreferences> {
  const response = await accountApi.put(
    '/accounts/notification-preferences',
    data
  );
  return (response.data as NotificationPreferencesResponse).data;
}

/**
 * Notification Preferences API object for convenient imports
 */
export const notificationPreferencesApiHelper = {
  getNotificationPreferences,
  updateNotificationPreferences,
};

export default notificationPreferencesApiHelper;
