import { ApiCore } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import type { TInstructor, TStudent } from 'store/fs-manager/types';

const api = new ApiCore();

const studentApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TStudent[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TStudent>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TStudent>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students`,
      data
    );
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TStudent>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/${data.id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/delete`,
      ids
    );
    return response;
  },
  getInstructors: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/${id}/instructors`,
      params
    );
    return response;
  },
};

export default studentApiHelper;
