import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TClass } from '../class';
import { TPriceListEntryType } from './price-list-products';


export interface createTrainingHourData {
  class_id: string;
  mandatory_hours?: number;
  type?: string;
  duplicate_class_details?: boolean;
  duplicate_class_id?: string;
}

export const trainingHourHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TTrainingHour[]>> => {
    const response = await accountApi.get(
      `/fahrschule/training-details`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TTrainingHour>> => {
    const response = await accountApi.get(
      `/fahrschule/training-details/${id}`,
      params
    );
    return response;
  },
  create: async (
    data: createTrainingHourData
  ): Promise<AxiosResponse<TTrainingHour>> => {
    const response = await accountApi.post(
      `/fahrschule/training-details`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: Partial<TTrainingHour>
  ): Promise<AxiosResponse<TTrainingHour>> => {
    const response = await accountApi.patch(
      `/fahrschule/training-details/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/training-details`,
      payload
    );
    return response;
  },
};

export interface TTrainingHour {
  id: string;
  class_id: string;
  class: TClass;
  type: string;
  product_id: string;
  product: TPriceListEntryType;
  mandatory_hours: number;
  created_at: string;
  deleted_at: string | null;
  updated_at: string;
  archived_at: string | null;
  mins_per_hour: number;
}
