'use client';

import { useState, useEffect, useCallback } from 'react';
import { ActionIcon } from '@/components/ui/action-icon';
import { useCommonTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

// Network Information API types
interface NetworkConnection extends EventTarget {
  readonly effectiveType: '2g' | '3g' | '4g' | 'slow-2g';
  readonly rtt: number;
  readonly downlink: number;
  readonly saveData: boolean;
  readonly type:
    | 'bluetooth'
    | 'cellular'
    | 'ethernet'
    | 'none'
    | 'wifi'
    | 'wimax'
    | 'other'
    | 'unknown';
  addEventListener(type: 'change', listener: () => void): void;
  removeEventListener(type: 'change', listener: () => void): void;
}

// Extend Navigator interface to include connection property
declare global {
  interface Navigator {
    connection?: NetworkConnection;
    mozConnection?: NetworkConnection;
    webkitConnection?: NetworkConnection;
  }
}

// Network status types
type NetworkStatus = 'offline' | 'weak' | 'good' | 'excellent';

interface NetworkInfo {
  status: NetworkStatus;
  rtt?: number; // Round trip time
  downlink?: number; // Download speed in Mbps
  effectiveType?: string; // Connection type
}

// Network status icons
const NetworkIcons = {
  offline: (
    <svg
      className="h-[18px] w-auto"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M24 4.77c0-.28-.21-.52-.5-.55L2.4.72c-.28-.03-.53.18-.56.46-.03.28.18.53.46.56l21.1 3.5c.28.03.53-.18.56-.46.03-.28-.18-.53-.46-.56zm-1.5 2.23l-15 15c-.19.19-.19.51 0 .7.19.19.51.19.7 0l15-15c.19-.19.19-.51 0-.7-.19-.19-.51-.19-.7 0zM12 6C8.98 6 6.24 7.58 4.25 10l1.41 1.41C7.28 9.4 9.53 8.5 12 8.5s4.72.9 6.34 2.91L19.75 10C17.76 7.58 15.02 6 12 6zm0 4c-1.38 0-2.63.56-3.54 1.46L12 15l3.54-3.54C14.63 10.56 13.38 10 12 10z" />
      <path
        d="M2 2L22 22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  ),
  weak: (
    <svg
      className="h-[18px] w-auto"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v2h-2v-2zm0-8h2v6h-2V9z" />
      <path
        d="M2 17l2-2c2.76 0 5-2.24 5-5s-2.24-5-5-5l-2-2c4.42 0 8 3.58 8 8s-3.58 8-8 8z"
        opacity="0.3"
      />
    </svg>
  ),
  good: (
    <svg
      className="h-[18px] w-auto"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
    </svg>
  ),
  excellent: (
    <svg
      className="h-[18px] w-auto"
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9zm4 4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13zm4 4l3 3 3-3c-1.65-1.66-4.34-1.66-6 0z" />
    </svg>
  ),
};

// Color classes for different statuses
const statusColors = {
  offline: 'text-red-500 dark:text-red-400',
  weak: 'text-orange-500 dark:text-orange-400',
  good: 'text-yellow-500 dark:text-yellow-400',
  excellent: 'text-green-500 dark:text-green-400',
};

export default function NetworkStatus() {
  const { t } = useCommonTranslation();
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    status: 'excellent',
  });
  const [isVisible, setIsVisible] = useState(true);

  // Function to determine network status based on connection info
  const determineNetworkStatus = (): NetworkStatus => {
    if (!navigator.onLine) {
      return 'offline';
    }

    // Check if Network Information API is available
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    if (connection) {
      const { effectiveType, rtt, downlink } = connection;

      // Determine status based on effective connection type and metrics
      if (effectiveType === 'slow-2g' || rtt > 2000 || downlink < 0.5) {
        return 'weak';
      } else if (
        effectiveType === '2g' ||
        effectiveType === '3g' ||
        rtt > 1000 ||
        downlink < 2
      ) {
        return 'good';
      } else {
        return 'excellent';
      }
    }

    // Fallback: assume good connection if online but no detailed info
    return 'excellent';
  };

  // Update network status
  const updateNetworkStatus = useCallback(() => {
    const status = determineNetworkStatus();
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    setNetworkInfo({
      status,
      rtt: connection?.rtt,
      downlink: connection?.downlink,
      effectiveType: connection?.effectiveType,
    });
  }, []); // No dependencies needed since determineNetworkStatus uses only navigator

  // Get appropriate interval based on current status and visibility
  const getCheckInterval = useCallback(
    (status: NetworkStatus, visible: boolean): number => {
      if (!visible) return 0; // Don't check when app is not visible

      switch (status) {
        case 'offline':
          return 10000; // Check every 10 seconds when offline (to detect reconnection)
        case 'weak':
          return 60000; // Check every minute for weak connections
        case 'good':
          return 120000; // Check every 2 minutes for good connections
        case 'excellent':
          return 300000; // Check every 5 minutes for excellent connections
        default:
          return 120000; // Default to 2 minutes
      }
    },
    []
  ); // No dependencies needed since it's a pure function

  useEffect(() => {
    // Initial status check
    updateNetworkStatus();

    // Listen for online/offline events
    const handleOnline = () => updateNetworkStatus();
    const handleOffline = () => updateNetworkStatus();

    // Handle visibility changes (app active/inactive)
    const handleVisibilityChange = () => {
      const visible = !document.hidden;
      setIsVisible(visible);

      // Immediately update when app becomes visible
      if (visible) {
        updateNetworkStatus();
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Listen for connection changes (if supported)
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    if (connection) {
      connection.addEventListener('change', updateNetworkStatus);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (connection) {
        connection.removeEventListener('change', updateNetworkStatus);
      }
    };
  }, [updateNetworkStatus]); // Only depends on the memoized updateNetworkStatus function

  // Separate effect for managing the interval based on current status and visibility
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;

    const interval = getCheckInterval(networkInfo.status, isVisible);

    if (interval > 0) {
      intervalId = setInterval(() => {
        // Only check if the app is still visible
        if (!document.hidden) {
          updateNetworkStatus();
        }
      }, interval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [networkInfo.status, isVisible, getCheckInterval, updateNetworkStatus]); // This effect handles interval updates

  // Generate tooltip content
  const getTooltipContent = () => {
    const { status, rtt, downlink, effectiveType } = networkInfo;

    let statusText = '';
    switch (status) {
      case 'offline':
        statusText = t('networkStatus.offline');
        break;
      case 'weak':
        statusText = t('networkStatus.weak');
        break;
      case 'good':
        statusText = t('networkStatus.good');
        break;
      case 'excellent':
        statusText = t('networkStatus.excellent');
        break;
    }

    let details = statusText;
    if (status !== 'offline') {
      if (effectiveType) {
        details += `\nType: ${effectiveType.toUpperCase()}`;
      }
      if (rtt) {
        details += `\nLatency: ${rtt}ms`;
      }
      if (downlink) {
        details += `\nSpeed: ${downlink.toFixed(1)} Mbps`;
      }
    }

    return details;
  };

  return (
    <ActionIcon
      aria-label={t('networkStatus.title')}
      title={getTooltipContent()}
      variant="text"
      className="relative h-[34px] w-[34px] shadow backdrop-blur-md dark:bg-gray-100 md:h-9 md:w-9"
    >
      <div className={cn(statusColors[networkInfo.status])}>
        {NetworkIcons[networkInfo.status]}
      </div>
    </ActionIcon>
  );
}
