'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  getVapidPublicKey,
  subscribeWebPush,
  unsubscribeWebPush,
} from '@/data/api/helper/web-push';

export type WebPushPermission = 'default' | 'granted' | 'denied';

/** Reason why subscribe() failed */
export type WebPushErrorReason =
  | 'not_supported'
  | 'vapid_not_available'
  | 'sw_not_registered'
  | 'push_subscribe_failed'
  | 'backend_failed';

export interface UseWebPushReturn {
  /** Whether the browser supports Web Push */
  isSupported: boolean;
  /** Current Notification permission state */
  permission: WebPushPermission;
  /** Whether user has an active subscription on this browser */
  isSubscribed: boolean;
  /** Whether initial check is loading */
  isLoading: boolean;
  /** Subscribe to web push (requests permission if needed) */
  subscribe: () => Promise<boolean>;
  /** Unsubscribe from web push */
  unsubscribe: () => Promise<void>;
  /** Whether a subscribe/unsubscribe operation is in progress */
  isMutating: boolean;
  /** True if the last subscribe() call failed (not from permission denial) */
  subscribeError: boolean;
  /** Specific reason for the last failure */
  errorReason: WebPushErrorReason | null;
  /** Whether the VAPID key failed to load from the backend */
  isVapidError: boolean;
}

/**
 * Convert a base64 URL-encoded string to a Uint8Array (for VAPID key)
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from(Array.from(rawData, (char) => char.charCodeAt(0)));
}

/**
 * Hook for managing Web Push API subscriptions.
 *
 * Handles service worker registration, push subscription, permission state,
 * and notification click deep linking.
 *
 * @example
 * ```tsx
 * const { isSupported, permission, isSubscribed, subscribe, unsubscribe } = useWebPush();
 *
 * if (isSupported && !isSubscribed) {
 *   return <Button onClick={subscribe}>Enable Push Notifications</Button>;
 * }
 * ```
 */
export function useWebPush(): UseWebPushReturn {
  const [permission, setPermission] = useState<WebPushPermission>('default');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [subscribeError, setSubscribeError] = useState(false);
  const [errorReason, setErrorReason] = useState<WebPushErrorReason | null>(null);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const isSupported =
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window;

  // Fetch VAPID key from backend
  const { data: vapidKey, isError: isVapidError } = useQuery({
    queryKey: ['web-push', 'vapid-key'],
    queryFn: getVapidPublicKey,
    enabled: isSupported,
    staleTime: Infinity,
    retry: 1,
  });

  // Register service worker and check subscription state
  useEffect(() => {
    if (!isSupported) {
      setIsLoading(false);
      return;
    }

    setPermission(Notification.permission as WebPushPermission);

    navigator.serviceWorker
      .register('/sw.js')
      .then(async (registration) => {
        swRegistrationRef.current = registration;
        const subscription =
          await registration.pushManager.getSubscription();
        setIsSubscribed(!!subscription);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [isSupported]);

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: async (subscription: PushSubscription) => {
      const json = subscription.toJSON();
      await subscribeWebPush({
        endpoint: json.endpoint!,
        keys: {
          p256dh: json.keys!.p256dh!,
          auth: json.keys!.auth!,
        },
      });
    },
    onSuccess: () => setIsSubscribed(true),
  });

  // Unsubscribe mutation
  const unsubscribeMutation = useMutation({
    mutationFn: async (endpoint: string) => {
      await unsubscribeWebPush(endpoint);
    },
    onSuccess: () => setIsSubscribed(false),
  });

  const subscribe = useCallback(async (): Promise<boolean> => {
    setSubscribeError(false);
    setErrorReason(null);

    if (!isSupported) {
      setSubscribeError(true);
      setErrorReason('not_supported');
      return false;
    }
    if (!vapidKey) {
      setSubscribeError(true);
      setErrorReason('vapid_not_available');
      return false;
    }
    if (!swRegistrationRef.current) {
      setSubscribeError(true);
      setErrorReason('sw_not_registered');
      return false;
    }

    // Request permission
    const result = await Notification.requestPermission();
    setPermission(result as WebPushPermission);
    if (result !== 'granted') return false;

    try {
      // Subscribe via PushManager
      const subscription =
        await swRegistrationRef.current.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });

      // Send subscription to backend
      await subscribeMutation.mutateAsync(subscription);
      return true;
    } catch {
      setSubscribeError(true);
      setErrorReason('push_subscribe_failed');
      return false;
    }
  }, [isSupported, vapidKey, subscribeMutation]);

  const unsubscribe = useCallback(async () => {
    if (!swRegistrationRef.current) return;

    try {
      const subscription =
        await swRegistrationRef.current.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await unsubscribeMutation.mutateAsync(endpoint);
      }
    } catch {
      // Silently fail — subscription may already be invalid
    }
  }, [unsubscribeMutation]);

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    subscribe,
    unsubscribe,
    isMutating: subscribeMutation.isPending || unsubscribeMutation.isPending,
    subscribeError,
    errorReason,
    isVapidError,
  };
}

export default useWebPush;
