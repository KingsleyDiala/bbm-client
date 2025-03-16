import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TClass } from '../class';

const api = new ApiCore();

export interface createTrainingDetailData {
  class_id: string;
  mandatory_hours?: number;
  type?: string;
  duplicate_class_details?: boolean;
  duplicate_class_id?: string;
}

export const trainingDetailHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TTrainingDetail[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/training-details`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TTrainingDetail>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/training-details/${id}`,
      params
    );
    return response;
  },
  create: async (
    data: createTrainingDetailData
  ): Promise<AxiosResponse<TTrainingDetail>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/training-details`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: Partial<TTrainingDetail>
  ): Promise<AxiosResponse<TTrainingDetail>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/training-details/${id}`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]): Promise<AxiosResponse<any>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/training-details`,
      { id: id }
    );
    return response;
  },
};

export interface TTrainingDetail {
  id: string;
  class_id: string;
  class: TClass;
  type: string;
  mandatory_hours: number;
  created_at: string;
  deleted_at: string | null;
  updated_at: string;
  archived_at: string | null;
  mins_per_hour: number;
}
