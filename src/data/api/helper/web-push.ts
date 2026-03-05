/**
 * Web Push API Helper
 * API functions for managing web push subscriptions
 */

import { accountApi } from '@/utils/api-core';

/**
 * Get the VAPID public key for client-side push subscription
 */
export async function getVapidPublicKey(): Promise<string> {
  const response = await accountApi.get('/web-push/vapid-key');
  return response.data.data.publicKey;
}

/**
 * Register a web push subscription with the backend
 */
export async function subscribeWebPush(subscription: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}): Promise<void> {
  await accountApi.post('/web-push/subscribe', subscription);
}

/**
 * Unsubscribe a web push subscription
 */
export async function unsubscribeWebPush(endpoint: string): Promise<void> {
  await accountApi.delete('/web-push/subscribe', {
    data: { endpoint },
  });
}
