import { ApiCore } from '@/utils/api-core';
import { TFile } from './helper/fahrschule/upload';

const api = ApiCore;

// Generic API response wrapper type for new backend structure
// Note: ApiCore (httpClient) already unwraps response.data, so we return this directly
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type UploadFileParams = {
  id?: string;
  bucket?: string;
  file_name?: string;
  original_name?: string;
  type?: string;
  created_at_from?: string;
  created_at_to?: string;
  size_min?: number;
  size_max?: number;
  limit?: number;
};

// Upload API functions
// Note: ApiCore already unwraps response.data, so return types are ApiResponse<T> not AxiosResponse<ApiResponse<T>>
export const uploadApi = {
  // Upload a single file
  uploadFile: async (
    file: any,
    options?: { private?: boolean }
  ): Promise<ApiResponse<{ file: TFile }>> => {
    const formData = new FormData();
    formData.append('file', file);
    if (options?.private) {
      formData.append('private', 'true');
    }
    return await api.post(`/fahrschule/files/upload`, formData);
  },

  // Upload multiple files
  uploadMultipleFiles: async (
    files: File[]
  ): Promise<ApiResponse<{ files: TFile[] }>> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('file', file);
    });
    return await api.post(`/fahrschule/files/upload`, formData);
  },

  // Update a file by ID
  updateFile: async (
    id: string,
    file: File
  ): Promise<ApiResponse<{ fileRecord: TFile }>> => {
    return await api.put(`/fahrschule/files/upload/${id}`, { file });
  },

  // Get a single file by ID
  getFile: async (
    fileId: string
  ): Promise<ApiResponse<{ fileRecord: TFile }>> => {
    return await api.get(`/fahrschule/files/${fileId}`, {});
  },

  // Get analytics
  getAnalytics: async (): Promise<
    ApiResponse<{
      totalStorage: number;
      storageByType: Record<string, number>;
      countByType: Record<string, number>;
      s3ObjectCount: number;
      s3TotalSize: number;
    }>
  > => {
    return await api.get(`/fahrschule/files/analytics`, {});
  },

  // List files with optional query params
  listFiles: async (
    params?: UploadFileParams
  ): Promise<ApiResponse<{ files: TFile[] }>> => {
    return await api.get(`/fahrschule/files`, params || {});
  },

  // get file with signed url
  signedUrl: async (
    fileId: string,
    params?: Record<string, any>
  ): Promise<ApiResponse<{ download_url: string; expires_in: number }>> => {
    return await api.get(
      `/fahrschule/files/signed-url/${fileId}`,
      params || {}
    );
  },

  // Delete one or more files (by body)
  deleteFiles: async (
    fileIds: string[]
  ): Promise<ApiResponse<{ deletedFiles: TFile[] }>> => {
    const response = await api.delete(`/fahrschule/files/`, {
      data: { fileIds },
    });
    return response;
  },
  // Delete a single file by ID
  deleteFile: async (
    fileId: string
  ): Promise<ApiResponse<{ deletedFiles: TFile[] }>> => {
    return await api.delete(`/fahrschule/files/${fileId}`);
  },
};
