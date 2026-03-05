import { ApiCore } from '@/utils/api-core';
import type {
  DocumentTemplate,
  CreateDocumentTemplateData,
  UpdateDocumentTemplateData,
  DocumentTemplateFilters,
  DocumentTemplateListResponse,
  DocumentTemplateDependencies,
  TDocumentTemplateStatus,
} from '@/types/document-templates';

const apiClient = ApiCore;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

/**
 * Document Templates API Client
 * Handles all CRUD operations for document templates
 */
export const documentTemplatesApi = {
  /**
   * Get all document templates with optional filtering
   * @param filters - Optional filters for templates
   * @returns Promise with templates list (pagination metadata removed from API response)
   */
  getAll: async (
    filters?: DocumentTemplateFilters
  ): Promise<DocumentTemplateListResponse> => {
    try {
      const queryParams = new URLSearchParams();

      if (filters?.document_type) {
        queryParams.append('document_type', filters.document_type);
      }
      if (filters?.is_active !== undefined) {
        queryParams.append('is_active', filters.is_active.toString());
      }
      if (filters?.search) {
        queryParams.append('search', filters.search);
      }
      if (filters?.page) {
        queryParams.append('page', filters.page.toString());
      }
      if (filters?.limit) {
        queryParams.append('limit', filters.limit.toString());
      }

      const url = `/documents/templates${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`;

      // API now returns simplified response: { success: true, data: [...] }
      // Pagination parameters still work for server-side filtering
      const response = await apiClient.get(url);

      return response;
    } catch (error) {
      return handleError('Error fetching document templates', error);
    }
  },

  /**
   * Get a single document template by ID
   * @param id - Template ID
   * @returns Promise with template data
   */
  getOne: async (id: string): Promise<DocumentTemplate> => {
    try {
      const response = await apiClient.get(`/documents/templates/${id}`);
      return response.data;
    } catch (error) {
      return handleError(
        `Error fetching document template with ID ${id}`,
        error
      );
    }
  },

  /**
   * Create a new document template
   * @param templateData - Template data to create
   * @returns Promise with created template
   */
  create: async (
    templateData: CreateDocumentTemplateData
  ): Promise<DocumentTemplate> => {
    try {
      const response = await apiClient.post(
        '/documents/templates',
        templateData
      );
      return response.data;
    } catch (error) {
      return handleError('Error creating document template', error);
    }
  },

  /**
   * Update an existing document template
   * @param id - Template ID to update
   * @param templateData - Updated template data
   * @returns Promise with updated template
   */
  update: async (
    id: string,
    templateData: UpdateDocumentTemplateData
  ): Promise<DocumentTemplate> => {
    try {
      const response = await apiClient.patch(
        `/documents/templates/${id}`,
        templateData
      );
      return response.data;
    } catch (error) {
      return handleError(
        `Error updating document template with ID ${id}`,
        error
      );
    }
  },

  /**
   * Delete a document template
   * @param id - Template ID to delete
   * @returns Promise with success response
   */
  delete: async (
    id: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.delete(`/documents/templates/${id}`);
      return {
        success: true,
        message: response.message,
      };
    } catch (error) {
      return handleError(
        `Error deleting document template with ID ${id}`,
        error
      );
    }
  },

  /**
   * Disable a document template (sets status to INACTIVE)
   * @param id - Template ID
   * @returns Promise with success response
   */
  disable: async (
    id: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.patch(
        `/documents/templates/${id}/disable`
      );
      return {
        success: true,
        message: response.message,
      };
    } catch (error) {
      return handleError(
        `Error disabling document template with ID ${id}`,
        error
      );
    }
  },

  /**
   * Reactivate a document template (sets status from INACTIVE or DRAFT to ACTIVE)
   * @param id - Template ID
   * @returns Promise with success response
   */
  reactivate: async (
    id: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.patch(
        `/documents/templates/${id}/reactivate`
      );
      return {
        success: true,
        message: response.message,
      };
    } catch (error) {
      return handleError(
        `Error reactivating document template with ID ${id}`,
        error
      );
    }
  },

  /**
   * @deprecated Use disable() method instead for setting INACTIVE status
   * Toggle template active status (kept for backward compatibility)
   * @param id - Template ID
   * @param status - New status
   * @returns Promise with updated template
   */
  toggleActive: async (
    id: string,
    status: TDocumentTemplateStatus
  ): Promise<DocumentTemplate> => {
    try {
      const response = await apiClient.patch(`/documents/templates/${id}`, {
        status: status,
      });
      return response.data;
    } catch (error) {
      return handleError(`Error toggling template status for ID ${id}`, error);
    }
  },

  /**
   * Duplicate a template
   * @param id - Template ID to duplicate
   * @param newName - Name for the duplicated template
   * @returns Promise with duplicated template
   */
  duplicate: async (id: string, newName: string): Promise<DocumentTemplate> => {
    try {
      const response = await apiClient.post(
        `/documents/templates/${id}/duplicate`,
        { name: newName }
      );
      return response.data;
    } catch (error) {
      return handleError(`Error duplicating template with ID ${id}`, error);
    }
  },

  /**
   * Generate document template preview
   * @param id - Template ID
   * @param options - Preview generation options
   * @returns Promise with preview data
   */
  generatePreview: async (
    id: string,
    options: {
      sample_data?: Record<string, any>;
      format?: 'pdf' | 'html';
      template_content?: any;
      template_variables?: Record<string, any>;
      options?: {
        page_size?: 'A4' | 'Letter';
        orientation?: 'portrait' | 'landscape';
      };
    } = {}
  ): Promise<{
    success: boolean;
    message: string;
    data: {
      preview_data: string;
      content_type: string;
    };
  }> => {
    try {
      const response = await apiClient.post(
        `/documents/templates/${id}/preview`,
        options
      );
      return response;
    } catch (error) {
      return handleError(
        `Error generating preview for template ID ${id}`,
        error
      );
    }
  },

  /**
   * Get template creation dependencies
   * Provides all the reference data needed for template creation forms
   * @returns Promise with dependencies data
   */
  getDependencies: async (): Promise<DocumentTemplateDependencies> => {
    try {
      const response = await apiClient.get('/documents/templates/dependencies');
      return response.data;
    } catch (error) {
      return handleError('Error fetching template dependencies', error);
    }
  },

  /**
   * Bulk update status for multiple templates
   * @param ids - Array of template IDs
   * @param status - New status to set
   * @returns Promise with success response
   */
  bulkUpdateStatus: async (
    ids: string[],
    status: TDocumentTemplateStatus
  ): Promise<{ success: boolean; message: string; updated: number }> => {
    try {
      const response = await apiClient.patch(
        '/documents/templates/bulk/status',
        {
          ids,
          status,
        }
      );
      return {
        success: true,
        message: response.message,
        updated: response.data?.updated || ids.length,
      };
    } catch (error) {
      return handleError('Error bulk updating template statuses', error);
    }
  },

  /**
   * Bulk assign branches to multiple templates (adds to existing branches)
   * @param ids - Array of template IDs
   * @param branchIds - Array of branch IDs to add
   * @returns Promise with success response
   */
  bulkAssignBranches: async (
    ids: string[],
    branchIds: string[]
  ): Promise<{ success: boolean; message: string; updated: number }> => {
    try {
      const response = await apiClient.patch(
        '/documents/templates/bulk/assign-branches',
        {
          ids,
          branch_ids: branchIds,
        }
      );
      return {
        success: true,
        message: response.message,
        updated: response.data?.updated || ids.length,
      };
    } catch (error) {
      return handleError('Error bulk assigning branches to templates', error);
    }
  },

  // ==========================================================================
  // Bulk Regeneration APIs
  // ==========================================================================

  /**
   * Get bulk regeneration preview - shows which students would be affected
   * @param templateId - Template ID
   * @param params - Preview parameters
   * @returns Promise with preview data
   */
  getBulkRegenerationPreview: async (
    templateId: string,
    params: {
      includeSignedDocuments: boolean;
      includeUnsignedDocuments: boolean;
      studentIds?: string[];
      branchIds: string[];
    }
  ): Promise<{
    success: boolean;
    data: {
      totalStudents: number;
      students: Array<{
        id: string;
        name: string;
        currentDocumentStatus: string | null;
        documentId: string | null;
      }>;
      templateName: string;
      templateVersion: string;
      templateType: string;
    };
  }> => {
    try {
      const response = await apiClient.post(
        `/documents/templates/${templateId}/bulk-regeneration/preview`,
        params
      );
      return response;
    } catch (error) {
      return handleError('Error fetching bulk regeneration preview', error);
    }
  },

  /**
   * Start bulk regeneration job
   * @param templateId - Template ID
   * @param params - Regeneration parameters
   * @returns Promise with job ID
   */
  startBulkRegeneration: async (
    templateId: string,
    params: {
      includeSignedDocuments: boolean;
      includeUnsignedDocuments: boolean;
      studentIds?: string[];
      branchIds: string[];
    }
  ): Promise<{
    success: boolean;
    message: string;
    data: { jobId: string };
  }> => {
    try {
      const response = await apiClient.post(
        `/documents/templates/${templateId}/bulk-regeneration/start`,
        params
      );
      return response;
    } catch (error) {
      return handleError('Error starting bulk regeneration', error);
    }
  },

  /**
   * Get bulk regeneration job status
   * @param jobId - Job ID
   * @returns Promise with job status
   */
  getBulkRegenerationStatus: async (
    jobId: string
  ): Promise<{
    success: boolean;
    data: {
      id: string;
      status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
      totalCount: number;
      processedCount: number;
      successCount: number;
      errorCount: number;
      errorDetails: Array<{
        studentId: string;
        studentName: string;
        error: string;
      }> | null;
      startedAt: string | null;
      completedAt: string | null;
      createdAt: string;
    };
  }> => {
    try {
      const response = await apiClient.get(
        `/documents/bulk-regeneration/${jobId}/status`
      );
      return response;
    } catch (error) {
      return handleError('Error fetching bulk regeneration status', error);
    }
  },

  /**
   * Cancel bulk regeneration job
   * @param jobId - Job ID
   * @returns Promise with success response
   */
  cancelBulkRegeneration: async (
    jobId: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await apiClient.post(
        `/documents/bulk-regeneration/${jobId}/cancel`
      );
      return {
        success: true,
        message: response.message,
      };
    } catch (error) {
      return handleError('Error cancelling bulk regeneration', error);
    }
  },
};

export default documentTemplatesApi;
