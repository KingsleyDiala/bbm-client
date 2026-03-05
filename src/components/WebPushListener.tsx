'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { PiBellRinging } from 'react-icons/pi';

/**
 * Listens for foreground push messages from the service worker.
 * When the browser tab is active, the service worker sends a FOREGROUND_PUSH message
 * instead of showing a native notification. This component receives that message
 * and shows a toast notification within the app.
 *
 * Also handles NOTIFICATION_CLICK messages for deep linking.
 *
 * The foreground behavior can be toggled via localStorage('web-push-foreground').
 * Default is 'true' (show foreground toasts).
 */
export default function WebPushListener() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations('common.notifications');

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'FOREGROUND_PUSH') {
        const showForeground =
          localStorage.getItem('web-push-foreground') !== 'false';

        if (showForeground && event.data.payload) {
          const { title, body, data } = event.data.payload;

          toast(title, {
            description: body,
            icon: <PiBellRinging className="h-5 w-5 text-primary" />,
            duration: 6000,
            action: data?.url
              ? {
                  label: t('viewAction'),
                  onClick: () => router.push(data.url),
                }
              : undefined,
          });
        }

        // Invalidate notification count to show updated badge
        queryClient.invalidateQueries({
          queryKey: ['notifications', 'unread-count'],
        });
      }

      if (event.data?.type === 'NOTIFICATION_CLICK' && event.data.url) {
        router.push(event.data.url);
      }
    };

    navigator.serviceWorker.addEventListener('message', handler);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handler);
    };
  }, [router, queryClient]);

  return null;
}
