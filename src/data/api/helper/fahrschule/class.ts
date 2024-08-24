import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';

const api = new ApiCore();

export const classesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TClass[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/class/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes`,
      data
    );
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes/class`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes/delete`,
      { id: id }
    );
    return response;
  },
};

export type TClass = {
  id: string;
  name: string;
  description: string;
  category: string;
  isActive: boolean;
  createdAt: Date;
  deletedAt?: Date | null;
  archivedAt?: Date | null;
}
