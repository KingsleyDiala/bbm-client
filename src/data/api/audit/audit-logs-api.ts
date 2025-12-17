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
