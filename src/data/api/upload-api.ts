import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TFile } from './helper/fahrschule/upload';

const api = ApiCore;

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
  ): Promise<AxiosResponse<{ fileRecord: TFile }>> => {
    return (await api.post(`/files/upload`, [file])) as AxiosResponse<{
      fileRecord: TFile;
    }>;
  },

  // Upload multiple files
  uploadMultipleFiles: async (
    files: File[]
  ): Promise<AxiosResponse<{ files: TFile[] }>> => {
    // createWithFile expects an object, so pass { file: files }
    return (await api.post(`/files/upload/file`, files)) as AxiosResponse<{
      files: TFile[];
    }>;
  },

  // Update a file by ID
  updateFile: async (
    id: string,
    file: File
  ): Promise<AxiosResponse<{ fileRecord: TFile }>> => {
    return (await api.put(`/files/upload/${id}`, {
      file,
    })) as AxiosResponse<{ fileRecord: TFile }>;
  },

  // Get a single file by ID
  getFile: async (
    fileId: string
  ): Promise<AxiosResponse<{ fileRecord: TFile }>> => {
    return await api.get(`/files/${fileId}`, {});
  },

  // Get analytics
  getAnalytics: async (): Promise<
    AxiosResponse<{
      totalStorage: number;
      storageByType: Record<string, number>;
      countByType: Record<string, number>;
      s3ObjectCount: number;
      s3TotalSize: number;
    }>
  > => {
    return await api.get(`/files/analytics`, {});
  },

  // List files with optional query params
  listFiles: async (params?: UploadFileParams): Promise<{ files: TFile[] }> => {
    const response = await api.get(`/files`, params || {});
    return response.data;
  },

  // get file with signed url
  signedUrl: async (
    fileId: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<{ url: string }>> => {
    return await api.get(`/files/signed-url/${fileId}`, params || {});
  },

  // Delete one or more files (by body)
  deleteFiles: async (
    fileIds: string[]
  ): Promise<AxiosResponse<{ deletedFiles: TFile[] }>> => {
    const response = await api.delete(`/files/`, { data: { fileIds } });
    return response as AxiosResponse<{ deletedFiles: TFile[] }>;
  },
  // Delete a single file by ID
  deleteFile: async (
    fileId: string
  ): Promise<AxiosResponse<{ deletedFiles: TFile[] }>> => {
    return await api.delete(`/files/${fileId}`);
  },
};
