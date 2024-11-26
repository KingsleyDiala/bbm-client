import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';

const api = new ApiCore();

export const imageData = {
  // Fetch all images with optional query parameters
  getAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TImage[]>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images`,
        params
      );
    } catch (error) {
      console.error('Failed to fetch all images:', error);
      throw error;
    }
  },

  // Fetch a single image by ID
  getOne: async (
    id: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TImage>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images/${id}`,
        params
      );
    } catch (error) {
      console.error(`Failed to fetch image with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new image
  create: async (data: Partial<TImage>): Promise<AxiosResponse<TImage>> => {
    try {
      return await api.create(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images`,
        data
      );
    } catch (error) {
      console.error('Failed to create image:', error);
      throw error;
    }
  },

  // Update an existing image
  update: async (
    id: number,
    data: Partial<TImage>
  ): Promise<AxiosResponse<TImage>> => {
    try {
      return await api.updatePatch(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images/${id}`,
        data
      );
    } catch (error) {
      console.error(`Failed to update image with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete one or more images by IDs
  delete: async (ids: number | number[]): Promise<AxiosResponse<void>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    try {
      return await api.create(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/upload/images/delete`,
        payload
      );
    } catch (error) {
      console.error(`Failed to delete image(s) with ID(s): ${ids}`, error);
      throw error;
    }
  },
};

export interface TImage {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number;
  url: string;
  file_hash?: string;
  app_url?: string;
  created_at: string;
  deleted_at?: string | null;
  archived_at?: string | null;
}
