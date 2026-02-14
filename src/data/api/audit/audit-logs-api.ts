import { ApiCore } from '@/utils/api-core';
import type { AuditLogEntry, AuditLogFilters } from '@/types/audit-logs';

const apiClient = ApiCore;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

/**
 * Audit Logs API Client
 * Handles audit log retrieval operations
 */
export const auditLogsApi = {
  /**
   * Get audit logs for a specific entity
   * @param entity - Entity type (e.g., "DocumentTemplate", "User", "Account")
   * @param entityId - The specific record's ID
   * @param filters - Optional filters for audit logs
   * @returns Promise with audit log entries
   */
  getEntityAuditLogs: async (
    entity: string,
    entityId: string,
    filters?: AuditLogFilters
  ): Promise<AuditLogEntry[]> => {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.limit) {
        queryParams.append('limit', filters.limit.toString());
      }

      if (filters?.offset) {
        queryParams.append('offset', filters.offset.toString());
      }

      const queryString = queryParams.toString();
      const url = `/audit/entity/${entity}/${entityId}${
        queryString ? `?${queryString}` : ''
      }`;

      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      return handleError(
        `Error fetching audit logs for ${entity} ${entityId}`,
        error
      );
    }
  },

  /**
   * Get own activity logs (self-service, no admin permission required)
   * @param filters - Optional filters for pagination, action type, entity, date range, search
   * @returns Promise with paginated audit log data
   */
  getMyAuditLogs: async (
    filters?: {
      limit?: number;
      offset?: number;
      action?: string;
      entity?: string;
      search?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<{ logs: AuditLogEntry[]; total: number; limit: number; offset: number }> => {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.limit) queryParams.append('limit', filters.limit.toString());
      if (filters?.offset) queryParams.append('offset', filters.offset.toString());
      if (filters?.action) queryParams.append('action', filters.action);
      if (filters?.entity) queryParams.append('entity', filters.entity);
      if (filters?.search) queryParams.append('search', filters.search);
      if (filters?.startDate) queryParams.append('startDate', filters.startDate);
      if (filters?.endDate) queryParams.append('endDate', filters.endDate);

      const queryString = queryParams.toString();
      const url = `/audit/my-logs${queryString ? `?${queryString}` : ''}`;

      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      return handleError('Error fetching activity logs', error);
    }
  },

  /**
   * Get audit logs for a specific document template
   * Convenience method for document template audit logs
   * @param templateId - Document template ID
   * @param filters - Optional filters for audit logs
   * @returns Promise with audit log entries
   */
  getDocumentTemplateAuditLogs: async (
    templateId: string,
    filters?: AuditLogFilters
  ): Promise<AuditLogEntry[]> => {
    return auditLogsApi.getEntityAuditLogs(
      'DocumentTemplate',
      templateId,
      filters
    );
  },
};

export default auditLogsApi;
