/**
 * Audit Log Types
 * TypeScript interfaces for audit log entries and API responses
 */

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
    label: string;
    color: string;
  }
> = {
  CREATE: {
    status: 'success',
    label: 'Created',
    color: 'text-green',
  },
  UPDATE: {
    status: 'pending',
    label: 'Updated',
    color: 'text-orange',
  },
  DELETE: {
    status: 'canceled',
    label: 'Deleted',
    color: 'text-red',
  },
  ACTIVATE: {
    status: 'success',
    label: 'Activated',
    color: 'text-green',
  },
  DISABLE: {
    status: 'canceled',
    label: 'Deactivated',
    color: 'text-red',
  },
  REACTIVATE: {
    status: 'success',
    label: 'Reactivated',
    color: 'text-green',
  },
};

// Convert audit logs to timeline format for Timeline component
export function convertAuditLogsToTimelineData(
  auditLogs: AuditLogEntry[]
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
        : 'Unknown User';

      return {
        id: log.id,
        title: actionConfig?.label || 'Action',
        text: `${actionConfig?.label || 'Action'} by ${userName}`,
        date: date.toLocaleDateString(),
        time: date.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: actionConfig?.status || 'pending',
        hightlightedText: log.account.email,
        icon: undefined, // Timeline will use default icon based on status
      };
    });
}
