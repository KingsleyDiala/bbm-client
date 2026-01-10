'use client';

import { useTranslations } from 'next-intl';
import {
  PiDesktop,
  PiDeviceMobile,
  PiDeviceTablet,
  PiMapPin,
  PiGlobe,
  PiClock,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { formatDistanceToNow } from 'date-fns';
import { de } from 'date-fns/locale';
import type { ActiveSession } from '@/types/session';

interface SessionCardProps {
  /** The session data */
  session: ActiveSession;
  /** Callback when user wants to revoke/end the session */
  onRevoke?: () => void;
  /** Whether this session is currently being revoked */
  isRevoking?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Get the appropriate device icon based on device type
 */
function getDeviceIcon(device: string) {
  const lowerDevice = device.toLowerCase();

  if (
    lowerDevice.includes('iphone') ||
    lowerDevice.includes('android') ||
    lowerDevice.includes('phone') ||
    lowerDevice.includes('mobile')
  ) {
    return PiDeviceMobile;
  }

  if (
    lowerDevice.includes('ipad') ||
    lowerDevice.includes('tablet') ||
    lowerDevice.includes('surface')
  ) {
    return PiDeviceTablet;
  }

  // Default to desktop/monitor
  return PiDesktop;
}

export function SessionCard({
  session,
  onRevoke,
  isRevoking = false,
  className,
}: SessionCardProps) {
  const t = useTranslations(
    'common.account.settings.passwordSettings.loggedDevices'
  );

  const DeviceIcon = getDeviceIcon(session.device);
  const deviceName = session.device || t('unknownDevice');
  const browserOS =
    [session.browser, session.os].filter(Boolean).join(' • ') || t('unknownBrowser');
  const location = session.location || t('unknownLocation');

  // Format last active date relative to now
  let lastActive = '';
  try {
    const date = new Date(session.last_active_at);
    lastActive = formatDistanceToNow(date, {
      addSuffix: true,
      locale: de,
    });
  } catch {
    lastActive = session.last_active_at;
  }

  return (
    <div
      className={cn(
        'flex items-start gap-4 rounded-xl border border-gray-200 bg-gray-0 p-4',
        className
      )}
    >
      {/* Device Icon */}
      <div
        className={cn(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
          session.is_current ? 'bg-primary/10' : 'bg-gray-100'
        )}
      >
        <DeviceIcon
          className={cn(
            'h-6 w-6',
            session.is_current ? 'text-primary' : 'text-gray-500'
          )}
        />
      </div>

      {/* Session Info */}
      <div className="min-w-0 flex-1">
        {/* Device Name + Current Badge */}
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h4 className="truncate text-base font-semibold text-gray-900">
            {deviceName}
          </h4>
          {session.is_current && (
            <span className="relative inline-flex items-center rounded-md border border-gray-200 py-1 pe-2.5 ps-5 text-xs font-semibold text-gray-900 before:absolute before:start-2.5 before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full before:bg-green-500">
              {t('current')}
            </span>
          )}
        </div>

        {/* Browser and OS */}
        <div className="mb-1 flex items-center gap-1.5 text-sm text-gray-500">
          <PiGlobe className="h-4 w-4 shrink-0" />
          <span className="truncate">{browserOS}</span>
        </div>

        {/* Location */}
        <div className="mb-1 flex items-center gap-1.5 text-sm text-gray-500">
          <PiMapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">{location}</span>
        </div>

        {/* Last Active */}
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <PiClock className="h-4 w-4 shrink-0" />
          <span>{lastActive}</span>
        </div>
      </div>

      {/* Revoke Button (only for non-current sessions) */}
      {!session.is_current && onRevoke && (
        <Button
          variant="outline"
          color="danger"
          size="sm"
          className="shrink-0"
          onClick={onRevoke}
          isLoading={isRevoking}
          disabled={isRevoking}
        >
          {t('revoke')}
        </Button>
      )}
    </div>
  );
}

export default SessionCard;
