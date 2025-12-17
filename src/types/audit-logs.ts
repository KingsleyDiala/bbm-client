/**
 * Audit Log Types
 * TypeScript interfaces for audit log entries and API responses
 */
import { DateFormatUtils, SupportedLocale } from '@/utils/translation-helpers';
import { CommonTranslationFn } from '@/types/i18n';

export interface AuditLogUser {
  first_name: string;
  last_name: string;
  middle_name: string | null;
}

export interface AuditLogAccount {
  id: string;
  email: string;
  entity_type: string;
  entity_id: string;
  User: AuditLogUser | null;
}

export interface AuditLogEntry {
  id: string;
  action: string; // "CREATE", "UPDATE", "DELETE", etc.
  created_at: Date;
  account_id: string;
  entity: string | null;
  entity_id: string | null;
  ip_address: string | null;
  new_values: any | null; // New data after change
  old_values: any | null; // Previous data before change
  user_agent: string | null;
  account: AuditLogAccount;
}

export interface AuditLogResponse {
  success: boolean;
  message: string;
  data: AuditLogEntry[];
}

export interface AuditLogFilters {
  limit?: number; // 1-1000, default: 100
  offset?: number; // Number of records to skip
}

// Timeline data structure for the Timeline component
export interface AuditTimelineData {
  date: string;
  time: string;
  title: string;
  text: string;
  hightlightedText?: string;
  status?: 'success' | 'pending' | 'canceled';
  icon?: React.ReactNode;
}

// Helper type for action colors/statuses
export type AuditActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'ACTIVATE'
  | 'DISABLE'
  | 'REACTIVATE';

export const AUDIT_ACTION_CONFIG: Record<
  AuditActionType,
  {
    status: 'success' | 'pending' | 'canceled';
    translationKey: string;
    color: string;
  }
> = {
  CREATE: {
    status: 'success',
    translationKey: 'auditLog.actions.created',
    color: 'text-green',
  },
  UPDATE: {
    status: 'pending',
    translationKey: 'auditLog.actions.updated',
    color: 'text-orange',
  },
  DELETE: {
    status: 'canceled',
    translationKey: 'auditLog.actions.deleted',
    color: 'text-red',
  },
  ACTIVATE: {
    status: 'success',
    translationKey: 'auditLog.actions.activated',
    color: 'text-green',
  },
  DISABLE: {
    status: 'canceled',
    translationKey: 'auditLog.actions.disabled',
    color: 'text-red',
  },
  REACTIVATE: {
    status: 'success',
    translationKey: 'auditLog.actions.reactivated',
    color: 'text-green',
  },
};

// Convert audit logs to timeline format for Timeline component
export function convertAuditLogsToTimelineData(
  auditLogs: AuditLogEntry[],
  t: CommonTranslationFn,
  locale: SupportedLocale = 'de'
): AuditTimelineData[] {
  if (!Array.isArray(auditLogs)) {
    return [];
  }

  return auditLogs
    .sort((a, b) => {
      // Sort by created_at in descending order (most recent first)
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB.getTime() - dateA.getTime();
    })
    .map((log) => {
      const actionConfig = AUDIT_ACTION_CONFIG[log.action as AuditActionType];
      const date = new Date(log.created_at);
      const userName = log.account.User
        ? `${log.account.User.first_name} ${log.account.User.last_name}`.trim()
        : t('auditLog.unknownUser');

      // Get translated action label
      const actionLabel = actionConfig
        ? t(actionConfig.translationKey as any)
        : t('auditLog.defaultAction');

      return {
        id: log.id,
        title: actionLabel,
        text: t('auditLog.actionBy', { action: actionLabel, user: userName }),
        date: DateFormatUtils.formatDateOnly(date, locale),
        time: DateFormatUtils.formatTimeOnly(date, locale),
        status: actionConfig?.status || 'pending',
        hightlightedText: log.account.email,
        icon: undefined, // Timeline will use default icon based on status
      };
    });
}
