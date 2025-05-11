import { ApiCore } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

const api = new ApiCore();

export const branchesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TBranch[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TBranch>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches`,
      payload
    );
    return response;
  },
};

export type TBranch = {
  id: string;
  name: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  is_active: boolean;
  created_at: Date;
  archive_at?: Date | null;
};
