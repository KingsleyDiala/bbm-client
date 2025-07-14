import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TFile } from './upload';

const api = new ApiCore();

export type TFeaturedImage = {
  id: string;
  file_id: string;
  file: TFile;
  created_at: string;
  updated_at?: string | null;
};

export const featuredImageApi = {
  // List all featured images
  getAll: async (): Promise<AxiosResponse<TFeaturedImage[]>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/featured-images`,
      {}
    );
  },

  // Get a single featured image by ID
  getOne: async (id: string): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/featured-images/${id}`,
      {}
    );
  },

  // Create a new featured image
  create: async (file_id: string): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/featured-images`,
      { file_id }
    );
  },

  // Update a featured image
  update: async (
    id: string,
    file_id: string
  ): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/featured-images/${id}`,
      { file_id }
    );
  },

  // Delete a featured image
  delete: async (id: string): Promise<AxiosResponse<void>> => {
    return await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/featured-images/${id}`
    );
  },
};
