'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import type { AuditLogEntry } from '@/types/audit-logs';
import type { ViewMode } from './activity-log-filters';
import {
  PiPlusBold,
  PiPencilSimpleBold,
  PiTrashBold,
  PiDownloadSimpleBold,
  PiExportBold,
  PiCheckCircleBold,
  PiProhibitBold,
  PiArrowsClockwiseBold,
  PiCaretDownBold,
  PiCaretUpBold,
  PiGlobeBold,
  PiSignInBold,
  PiSignOutBold,
  PiShieldCheckBold,
  PiKeyBold,
  PiLockBold,
  PiWarningBold,
  PiDevicesBold,
} from 'react-icons/pi';

type ActionIconConfig = {
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
};

const ACTION_ICON_MAP: Record<string, ActionIconConfig> = {
  CREATE: {
    icon: PiPlusBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  UPDATE: {
    icon: PiPencilSimpleBold,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  DELETE: {
    icon: PiTrashBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  DOWNLOAD: {
    icon: PiDownloadSimpleBold,
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  EXPORT: {
    icon: PiExportBold,
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  ACTIVATE: {
    icon: PiCheckCircleBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  DISABLE: {
    icon: PiProhibitBold,
    bgColor: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  REACTIVATE: {
    icon: PiArrowsClockwiseBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  // Auth actions
  LOGIN_SUCCESS: {
    icon: PiSignInBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  LOGIN_TRUSTED_DEVICE: {
    icon: PiDevicesBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  LOGIN_FAILED: {
    icon: PiWarningBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  LOGIN_FAILED_2FA: {
    icon: PiWarningBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  LOGIN_FAILED_BACKUP: {
    icon: PiWarningBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  LOGIN_2FA_REQUIRED: {
    icon: PiShieldCheckBold,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  LOGOUT_SUCCESS: {
    icon: PiSignOutBold,
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  LOGOUT_OTHER_DEVICES: {
    icon: PiSignOutBold,
    bgColor: 'bg-amber-100',
    iconColor: 'text-amber-600',
  },
  // 2FA actions
  TWO_FACTOR_VERIFIED: {
    icon: PiShieldCheckBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  TWO_FACTOR_EMAIL_VERIFIED: {
    icon: PiShieldCheckBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  '2FA_ENABLED': {
    icon: PiShieldCheckBold,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
  },
  '2FA_DISABLED': {
    icon: PiProhibitBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
  '2FA_SETUP_INITIATED': {
    icon: PiShieldCheckBold,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  '2FA_EMAIL_SENT': {
    icon: PiShieldCheckBold,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  // Account/security
  TOKEN_REFRESH_SUCCESS: {
    icon: PiArrowsClockwiseBold,
    bgColor: 'bg-gray-100',
    iconColor: 'text-gray-600',
  },
  PASSWORD_CHANGED: {
    icon: PiKeyBold,
    bgColor: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  ACCOUNT_LOCKED: {
    icon: PiLockBold,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600',
  },
};

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getChangedFields(
  oldValues: any,
  newValues: any
): { field: string; oldVal: any; newVal: any }[] {
  if (!oldValues && !newValues) return [];

  const changes: { field: string; oldVal: any; newVal: any }[] = [];

  if (newValues && !oldValues) {
    // CREATE - show new values
    Object.keys(newValues).forEach((key) => {
      if (key === 'id' || key === 'created_at' || key === 'updated_at') return;
      changes.push({ field: key, oldVal: null, newVal: newValues[key] });
    });
    return changes;
  }

  if (oldValues && !newValues) {
    // DELETE - show old values
    Object.keys(oldValues).forEach((key) => {
      if (key === 'id' || key === 'created_at' || key === 'updated_at') return;
      changes.push({ field: key, oldVal: oldValues[key], newVal: null });
    });
    return changes;
  }

  // UPDATE - show changed fields
  if (oldValues && newValues) {
    const allKeys = new Set([
      ...Object.keys(oldValues),
      ...Object.keys(newValues),
    ]);
    allKeys.forEach((key) => {
      if (key === 'id' || key === 'created_at' || key === 'updated_at') return;
      const oldVal = oldValues[key];
      const newVal = newValues[key];
      // For update entries with {old, new} structure
      if (oldVal && typeof oldVal === 'object' && 'old' in oldVal && 'new' in oldVal) {
        changes.push({ field: key, oldVal: oldVal.old, newVal: oldVal.new });
      } else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
        changes.push({ field: key, oldVal, newVal });
      }
    });
  }

  return changes;
}

function formatValue(val: any): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

interface ActivityLogEntryProps {
  entry: AuditLogEntry;
  viewMode: ViewMode;
}

export default function ActivityLogEntryItem({
  entry,
  viewMode,
}: ActivityLogEntryProps) {
  const t = useTranslations('common.activityLog');
  const [isExpanded, setIsExpanded] = useState(false);

  const actionConfig = ACTION_ICON_MAP[entry.action] || ACTION_ICON_MAP.UPDATE;
  const IconComponent = actionConfig.icon;

  // Check key existence before calling t() to avoid IntlError console logs
  const safeT = (key: string, fallback: string) => {
    if (!t.has(key as any)) return fallback;
    return t(key as any);
  };

  // Convert ACTION_NAME to "Action name" for display
  const humanize = (str: string) =>
    str
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());

  const actionLabel = safeT(`actions.${entry.action}`, humanize(entry.action));
  const entityLabel = entry.entity
    ? safeT(`entities.${entry.entity}`, entry.entity.replace(/([A-Z])/g, ' $1').trim())
    : '';

  const description = entityLabel
    ? `${actionLabel} ${entityLabel}`
    : actionLabel;

  const changes = getChangedFields(entry.old_values, entry.new_values);
  const hasDetails =
    changes.length > 0 || entry.ip_address || entry.user_agent;

  const showDetails = viewMode === 'detailed' || isExpanded;

  return (
    <div className="group flex gap-3 py-3">
      {/* Timeline dot + line */}
      <div className="flex flex-col items-center">
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
            actionConfig.bgColor
          )}
        >
          <IconComponent
            className={cn('h-3.5 w-3.5', actionConfig.iconColor)}
          />
        </div>
        <div className="mt-1 w-px flex-1 bg-gray-200 group-last:hidden" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <Text className="text-sm font-medium text-gray-900">
              {description}
            </Text>
            {entry.entity && (
              <span className="ml-1.5 inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                {entry.entity}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Text className="text-xs text-gray-400">
              {formatTime(entry.created_at)}
            </Text>
            {viewMode === 'simple' && hasDetails && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                {isExpanded ? (
                  <PiCaretUpBold className="h-3 w-3" />
                ) : (
                  <PiCaretDownBold className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* IP address in simple view */}
        {entry.ip_address && !showDetails && (
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-400">
            <PiGlobeBold className="h-3 w-3" />
            {entry.ip_address}
          </div>
        )}

        {/* Detail section */}
        {showDetails && hasDetails && (
          <div className="mt-2 space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
            {/* Changed fields */}
            {changes.length > 0 && (
              <div>
                <Text className="mb-1.5 text-xs font-medium text-gray-500">
                  {t('timeline.changedFields')}
                </Text>
                <div className="space-y-1">
                  {changes.slice(0, 10).map((change) => (
                    <div
                      key={change.field}
                      className="flex items-start gap-2 text-xs"
                    >
                      <span className="w-28 shrink-0 truncate font-mono text-gray-500">
                        {change.field}
                      </span>
                      {change.oldVal !== null && change.oldVal !== undefined && (
                        <span className="max-w-[120px] truncate rounded bg-red-50 px-1.5 py-0.5 text-red-600 line-through">
                          {formatValue(change.oldVal)}
                        </span>
                      )}
                      <span className="text-gray-400">&rarr;</span>
                      <span className="max-w-[120px] truncate rounded bg-green-50 px-1.5 py-0.5 text-green-600">
                        {formatValue(change.newVal)}
                      </span>
                    </div>
                  ))}
                  {changes.length > 10 && (
                    <Text className="text-xs text-gray-400">
                      +{changes.length - 10} more fields
                    </Text>
                  )}
                </div>
              </div>
            )}

            {/* Metadata */}
            {(entry.ip_address || entry.user_agent) && (
              <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-gray-200 pt-2 text-[11px] text-gray-400">
                {entry.ip_address && (
                  <span>
                    {t('timeline.ipAddress')}: {entry.ip_address}
                  </span>
                )}
                {entry.user_agent && (
                  <span className="max-w-[300px] truncate">
                    {t('timeline.userAgent')}: {entry.user_agent}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
