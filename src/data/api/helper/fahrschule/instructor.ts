import { ApiCore } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TInstructor } from 'store/fs-manager/types';

const api = new ApiCore();

const InstructorApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.get(
      `${process.env.API_URL}/students/instructor/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.create(
      `${process.env.API_URL}/instructors`,
      data
    );
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.updatePatch(
      `${process.env.API_URL}/instructors/${data.id}`,
      data
    );
    return response;
  },
  delete: async (ids: string[] | string): Promise<AxiosResponse> => {
    const response = await api.delete(
      `${process.env.API_URL}/instructors/${ids}`
    );
    return response;
  },
};

export default InstructorApiHelper;
