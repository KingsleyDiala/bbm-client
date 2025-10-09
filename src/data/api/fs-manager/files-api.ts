import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

// File metadata interface
export interface TFileMetadata {
  id: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  description?: string;
  category?: string;
  created_at: string;
  updated_at?: string;
}

// Upload response interface
export interface TFileUploadResponse {
  success: boolean;
  data: TFileMetadata;
}

// Signed URL response interface
export interface TSignedUrlResponse {
  success: boolean;
  data: {
    download_url: string;
    expires_in: number;
  };
}

// Analytics response interface
export interface TFileAnalytics {
  total_files: number;
  total_size: number;
  files_by_category: Record<string, number>;
  recent_uploads: TFileMetadata[];
}

// Delete response interface
export interface TFileDeleteResponse {
  success: boolean;
  message: string;
  deleted_count?: number;
}

// Upload parameters
export interface TFileUploadParams {
  file: File;
  description?: string;
  category?: string;
}

// Update file metadata parameters
export interface TFileUpdateParams {
  description?: string;
  category?: string;
}

/**
 * File Management API for Fahrschule
 * Handles secure file operations with proper authentication and signed URLs
 */
const filesApi = {
  /**
   * Upload a single file
   * @param params - Upload parameters including file and optional metadata
   */
  uploadFile: async (
    params: TFileUploadParams
  ): Promise<AxiosResponse<TFileUploadResponse>> => {
    const formData = new FormData();
    formData.append('file', params.file);

    if (params.description) {
      formData.append('description', params.description);
    }

    if (params.category) {
      formData.append('category', params.category);
    }

    const response = await accountApi.post(
      '/fahrschule/files/upload',
      formData
    );
    return response;
  },

  /**
   * Update file metadata
   * @param fileId - File ID to update
   * @param params - Update parameters
   */
  updateFileMetadata: async (
    fileId: string,
    params: TFileUpdateParams
  ): Promise<AxiosResponse<TFileUploadResponse>> => {
    const response = await accountApi.patch(
      `/fahrschule/files/upload/${fileId}`,
      params
    );
    return response;
  },

  /**
   * Get list of all files with metadata
   * @param params - Optional query parameters for filtering
   */
  getFiles: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TFileMetadata[]>> => {
    const response = await accountApi.get('/fahrschule/files/', { params });
    return response;
  },

  /**
   * Get specific file information by ID
   * @param fileId - File ID
   */
  getFileById: async (
    fileId: string
  ): Promise<AxiosResponse<TFileMetadata>> => {
    const response = await accountApi.get(`/fahrschule/files/${fileId}`);
    return response;
  },

  /**
   * Get signed download URL for secure file access
   * IMPORTANT: This is the primary method for file downloads
   * @param fileId - File ID to get signed URL for
   */
  getSignedDownloadUrl: async (
    fileId: string
  ): Promise<AxiosResponse<TSignedUrlResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/files/signed-url/${fileId}`
    );
    return response;
  },

  /**
   * Get file usage analytics and statistics
   */
  getFileAnalytics: async (): Promise<AxiosResponse<TFileAnalytics>> => {
    const response = await accountApi.get('/fahrschule/files/analytics');
    return response;
  },

  /**
   * Delete a single file
   * @param fileId - File ID to delete
   */
  deleteFile: async (
    fileId: string
  ): Promise<AxiosResponse<TFileDeleteResponse>> => {
    const response = await accountApi.delete(`/fahrschule/files/${fileId}`);
    return response;
  },

  /**
   * Delete multiple files
   * @param fileIds - Array of file IDs to delete
   */
  deleteMultipleFiles: async (
    fileIds: string[]
  ): Promise<AxiosResponse<TFileDeleteResponse>> => {
    const response = await accountApi.delete('/fahrschule/files/', {
      data: { fileIds },
    });
    return response;
  },

  /**
   * Secure file download helper
   * Forces actual download instead of opening in browser
   * @param fileId - File ID to download
   * @param fileName - Optional file name for download
   */
  downloadFile: async (fileId: string, fileName?: string): Promise<void> => {
    try {
      // Use the backend endpoint to download file with proper headers
      const response = await accountApi.get(
        `/fahrschule/files/download/${fileId}`,
        {
          responseType: 'blob', // Important for file downloads
          headers: {
            Accept: 'application/octet-stream',
          },
        }
      );

      // Create blob URL from response
      const blob = new Blob([response.data]);
      const blobUrl = URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || `file-${fileId}`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Failed to download file:', error);
      throw error;
    }
  },

  /**
   * Get file URL for viewing in modal
   * Returns signed URL for displaying in document viewer
   * @param fileId - File ID to view
   * @returns Promise resolving to the signed URL
   */
  viewFile: async (fileId: string): Promise<string> => {
    try {
      const response = await filesApi.getSignedDownloadUrl(fileId);
      return response.data.data.download_url;
    } catch (error) {
      console.error('Failed to get file URL:', error);
      throw error;
    }
  },

  /**
   * Get signed URL for file (for custom implementations)
   * @param fileId - File ID
   * @returns Promise resolving to signed URL string
   */
  getSignedUrl: async (fileId: string): Promise<string> => {
    const response = await filesApi.getSignedDownloadUrl(fileId);
    return response.data.data.download_url;
  },
};

export default filesApi;
