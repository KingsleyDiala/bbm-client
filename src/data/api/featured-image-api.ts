import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TFile } from './helper/fahrschule/upload';

export type TFeaturedImage = {
  id: string;
  file_id: string;
  created_at: string;
  updated_at?: string;
  file: TFile;
};

export type CreateFeaturedImageDto = {
  file_id: string;
};

export type UpdateFeaturedImageDto = Partial<CreateFeaturedImageDto>;

const api = new ApiCore();

export const featuredImageApi = {
  // Create a new featured image
  create: async (
    data: CreateFeaturedImageDto
  ): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.create('/fahrschule/featured-images', data);
  },

  // List all featured images
  list: async (): Promise<AxiosResponse<TFeaturedImage[]>> => {
    return await api.get('/fahrschule/featured-images', {});
  },

  // Get a single featured image by ID
  get: async (id: string): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.get(`/fahrschule/featured-images/${id}`, {});
  },

  // Update a featured image by ID
  update: async (
    id: string,
    data: UpdateFeaturedImageDto
  ): Promise<AxiosResponse<TFeaturedImage>> => {
    return await api.updatePatch(`/fahrschule/featured-images/${id}`, data);
  },

  // Delete a featured image by ID
  delete: async (id: string): Promise<AxiosResponse<{ success: boolean }>> => {
    return await api.delete(`/fahrschule/featured-images/${id}`);
  },
};
