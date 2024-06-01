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
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/branch/${id}`,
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
  update: async (data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches/branch`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/branches/delete`,
      { id: id }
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
  isActive: boolean;
  createdAt: Date;
  deletedAt?: Date | null;
  archivedAt?: Date | null;
};
