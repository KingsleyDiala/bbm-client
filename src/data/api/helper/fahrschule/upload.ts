import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';

const api = new ApiCore();

export type ImageParams = {
  file_name?: string;
  file_type?: string;
  is_featured?: string;
  created_at_from?: string;
  created_at_to?: string;
  updated_at_from?: string;
  updated_at_to?: string;
};

export const imageData = {
  // Fetch all images with optional query parameters
  getAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TImage[]>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images`,
      params
    );
  },

  // Fetch a single image by ID
  getOne: async (
    id: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TImage>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images/${id}`,
      params
    );
  },

  // Create a new image
  create: async (data: Partial<TImage>): Promise<AxiosResponse<TImage>> => {
    return await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images`,
      data
    );
  },

  // Update an existing image
  update: async (
    id: number,
    data: Partial<TImage>
  ): Promise<AxiosResponse<TImage>> => {
    return await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images/${id}`,
      data
    );
  },

  // Delete one or more images by IDs
  delete: async (ids: number[] | string[]): Promise<AxiosResponse<void>> => {
    const isInt = ids.every((id) => typeof id === 'number');
    const column = isInt ? 'ids' : 'urls';

    const payload = { [column]: ids };
    return await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images`,
      payload
    );
  },
};

export interface TImage {
  id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  url: string;
  is_featured?: boolean;
  file_hash?: string;
  app_url?: string;
  created_at: string;
  deleted_at?: string | null;
  archived_at?: string | null;
}
