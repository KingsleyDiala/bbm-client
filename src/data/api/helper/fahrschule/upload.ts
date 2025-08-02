import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TUser } from '../user';
import { TFeaturedImage } from '../../featured-image-api';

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
  ): Promise<AxiosResponse<TFile[]>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/files/upload/images`,
      params
    );
  },

  // Fetch a single image by ID
  getOne: async (
    id: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TFile>> => {
    return await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/files/upload/images/${id}`,
      params
    );
  },

  // Create a new image
  create: async (data: Partial<TFile>): Promise<AxiosResponse<TFile>> => {
    return await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/files/upload/images`,
      data
    );
  },

  // Update an existing image
  update: async (
    id: number,
    data: Partial<TFile>
  ): Promise<AxiosResponse<TFile>> => {
    return await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/files/upload/images/${id}`,
      data
    );
  },

  // Delete one or more images by IDs
  delete: async (ids: number[] | string[]): Promise<AxiosResponse<void>> => {
    const isInt = ids.every((id) => typeof id === 'number');
    const column = isInt ? 'ids' : 'urls';

    const payload = { [column]: ids };
    return await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/files/upload/images`,
      payload
    );
  },
};

export type TFile = {
  id: string;
  bucket: string;
  file_name: string;
  original_name: string;
  size: number;
  type: string;
  created_at: string;
  updated_at?: string | null;
  url: string;
  students: TStudent[];
  instructors: TInstructor[];
  users: TUser[];
  feat_images: TFeaturedImage[];
};
