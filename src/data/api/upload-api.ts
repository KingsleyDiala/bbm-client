import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TFile } from './helper/fahrschule/upload';

const api = ApiCore;

// Generic API response wrapper type for new backend structure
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
export const uploadApi = {
  // Upload a single file
  uploadFile: async (
    file: any
  ): Promise<AxiosResponse<ApiResponse<{ fileRecord: TFile }>>> => {
    const formData = new FormData();
    formData.append('file', file);
    return await api.post(`/fahrschule/files/upload`, formData);
  },

  // Upload multiple files
  uploadMultipleFiles: async (
    files: File[]
  ): Promise<AxiosResponse<ApiResponse<{ files: TFile[] }>>> => {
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
  ): Promise<AxiosResponse<ApiResponse<{ fileRecord: TFile }>>> => {
    return await api.put(`/fahrschule/files/upload/${id}`, { file });
  },

  // Get a single file by ID
  getFile: async (
    fileId: string
  ): Promise<AxiosResponse<ApiResponse<{ fileRecord: TFile }>>> => {
    return await api.get(`/fahrschule/files/${fileId}`, {});
  },

  // Get analytics
  getAnalytics: async (): Promise<
    AxiosResponse<
      ApiResponse<{
        totalStorage: number;
        storageByType: Record<string, number>;
        countByType: Record<string, number>;
        s3ObjectCount: number;
        s3TotalSize: number;
      }>
    >
  > => {
    return await api.get(`/fahrschule/files/analytics`, {});
  },

  // List files with optional query params
  listFiles: async (
    params?: UploadFileParams
  ): Promise<AxiosResponse<ApiResponse<{ files: TFile[] }>>> => {
    return await api.get(`/fahrschule/files`, params || {});
  },

  // get file with signed url
  signedUrl: async (
    fileId: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<ApiResponse<{ url: string }>>> => {
    return await api.get(
      `/fahrschule/files/signed-url/${fileId}`,
      params || {}
    );
  },

  // Delete one or more files (by body)
  deleteFiles: async (
    fileIds: string[]
  ): Promise<AxiosResponse<ApiResponse<{ deletedFiles: TFile[] }>>> => {
    const response = await api.delete(`/fahrschule/files/`, {
      data: { fileIds },
    });
    return response;
  },
  // Delete a single file by ID
  deleteFile: async (
    fileId: string
  ): Promise<AxiosResponse<ApiResponse<{ deletedFiles: TFile[] }>>> => {
    return await api.delete(`/fahrschule/files/${fileId}`);
  },
};
