import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TTestPlan as TestPlan } from 'store/fs-manager/test-store';

const api = new ApiCore();

export const testsPlanApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/test-plans`,
      params
    );
    return response;
  },
  getAvailablePlans: async (
    params?: any
  ): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/available-test-plans`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TestPlan>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/test-plans/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/test-plans`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/test-plans/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/test-plans`,
      payload
    );
    return response;
  },
};
