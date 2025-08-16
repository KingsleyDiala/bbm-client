'use client';

import { useEffect } from 'react';
import { useAlert } from '@/hooks/use-alert';
import { logoutNotificationService } from '@/utils/logout-notification';
import { Spinner } from '@heroui/react';

/**
 * Component that registers the logout notification callback
 * This should be included in the app layout to handle automatic logout notifications
 */
export default function LogoutNotificationManager() {
  const showAlert = useAlert();

  useEffect(() => {
    // Register the notification callback
    const showLogoutNotification = () => {
      showAlert({
        title: 'Sitzung abgelaufen',
        description: (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Spinner size="sm" variant="dots" />
              <span>
                Hey, deine Sitzung ist abgelaufen und du wirst automatisch
                abgemeldet.
              </span>
            </div>
            <p className="text-sm text-gray-600">
              Melde dich einfach nochmal an, um weiterzumachen.
            </p>
          </div>
        ),
        size: 'md',
        className: 'logout-notification-modal',
        // Don't show cancel button as this is automatic
      });
    };

    logoutNotificationService.registerCallback(showLogoutNotification);

    // Cleanup on unmount
    return () => {
      logoutNotificationService.clearCallback();
    };
  }, [showAlert]);

  // This component doesn't render anything
  return null;
}
