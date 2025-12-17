/**
 * Document Layout Configuration API
 * Base URL: /api/documents/layout-config
 *
 * This API handles the global document layout configuration including:
 * - Logo positioning and display settings
 * - Page margins configuration
 * - Logo file upload/management with size and type validation
 *
 * All endpoints require authentication and proper permissions.
 * File uploads use multipart/form-data with 'logo' as the field name.
 *
 * Note: This is a global configuration system - one config per application,
 * not branch-specific configurations.
 */

import { ApiCore } from '@/utils/api-core';
import { LOGO_UPLOAD_CONSTRAINTS } from '@/types/document-layout-config';
import type {
  DefaultLayoutConfigResponse,
  UpdateLayoutConfigResponse,
  GetActiveLayoutConfigResponse,
  UpdateLayoutConfigRequest,
  ApiResponse,
} from '@/types/document-layout-config';

// Local interface for form data with file upload
interface FormDataWithFile extends UpdateLayoutConfigRequest {
  logo?: File;
  signature?: File;
  remove_signature?: boolean;
}

const apiClient = ApiCore;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

/**
 * Document Layout Configuration API Client
 * Handles all CRUD operations for document layout configurations
 */
export const documentLayoutConfigApi = {
  /**
   * Get default configuration values and options
   * GET /api/documents/layout-config/defaults
   * @returns Promise with default values, constraints, and available options
   */
  getDefaults: async (): Promise<ApiResponse<DefaultLayoutConfigResponse>> => {
    try {
      const response = await apiClient.get('/documents/layout-config/defaults');
      return response;
    } catch (error) {
      return handleError('Error fetching layout config defaults', error);
    }
  },

  /**
   * Get the current global layout configuration
   * GET /api/documents/layout-config
   * @returns Promise with current configuration (or null if none exists)
   */
  getCurrent: async (): Promise<GetActiveLayoutConfigResponse> => {
    try {
      const response = await apiClient.get('/documents/layout-config');
      return response;
    } catch (error) {
      return handleError('Error fetching current layout configuration', error);
    }
  },

  /**
   * Update the global layout configuration
   * PATCH /api/documents/layout-config
   * @param configData - Configuration data including optional logo file and signature file
   * Supported fields: logo_position, logo_type, page_margins, logo (file), signature (file)
   * @returns Promise with updated configuration
   */
  updateGlobal: async (
    configData: FormDataWithFile
  ): Promise<UpdateLayoutConfigResponse> => {
    try {
      const formData = new FormData();

      // Add optional fields
      if (configData.logo_position) {
        formData.append('logo_position', configData.logo_position);
      }

      if (configData.logo_type) {
        formData.append('logo_type', configData.logo_type);
      }

      if (configData.page_margins) {
        formData.append(
          'page_margins',
          JSON.stringify(configData.page_margins)
        );
      }

      // Add logo file if provided
      if (configData.logo) {
        formData.append(
          LOGO_UPLOAD_CONSTRAINTS.FORM_FIELD_NAME,
          configData.logo
        );
      }

      // Add signature file if provided
      if (configData.signature) {
        formData.append('signature', configData.signature);
      }

      // Add remove_signature flag if provided
      if (configData.remove_signature === true) {
        formData.append('remove_signature', 'true');
      }

      const response = await apiClient.patch(
        '/documents/layout-config',
        formData
      );
      return response;
    } catch (error) {
      return handleError('Error updating global layout configuration', error);
    }
  },
};

export default documentLayoutConfigApi;
