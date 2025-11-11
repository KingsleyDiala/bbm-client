import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';


export const branchesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TBranch[]>> => {
    const response = await accountApi.get(
      `/fahrschule/branches`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.get(
      `/fahrschule/branches/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.post(
      `/fahrschule/branches`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.patch(
      `/fahrschule/branches/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/branches`,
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
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at: Date;
  archive_at?: Date | null;
};
