import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TTestPlan as TestPlan } from 'store/fs-manager/test-store';


export const testsPlanApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await accountApi.get(
      `/fahrschule/test-plans`,
      params
    );
    return response;
  },
  getAvailablePlans: async (
    params?: any
  ): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await accountApi.get(
      `/fahrschule/available-test-plans`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.get(
      `/fahrschule/test-plans/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.post(
      `/fahrschule/test-plans`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.patch(
      `/fahrschule/test-plans/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/test-plans`,
      payload
    );
    return response;
  },
};
