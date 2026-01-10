import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TTestPlan as TestPlan } from 'store/fs-manager/test-store';
import { GetAvailablePlansParams } from '@/types/student-exam';

// API response wrapper type
type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export const testsPlanApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await accountApi.get(`/fahrschule/test-plans`, params);
    // Handle both wrapped and unwrapped responses for backward compatibility
    const rawData = response.data;
    let testPlans: TestPlan[];

    // Check if response is wrapped in { success, message, data } format
    if (
      rawData &&
      typeof rawData === 'object' &&
      'data' in rawData &&
      'success' in rawData
    ) {
      testPlans = (rawData as ApiResponse<TestPlan[]>).data ?? [];
    } else if (Array.isArray(rawData)) {
      // Response is already an array (old format)
      testPlans = rawData as TestPlan[];
    } else {
      testPlans = [];
    }

    return { ...response, data: testPlans } as AxiosResponse<TestPlan[]>;
  },
  getAvailablePlans: async (
    params?: GetAvailablePlansParams
  ): Promise<AxiosResponse<TestPlan[]>> => {
    const response = await accountApi.get(
      `/fahrschule/available-test-plans`,
      params
    );
    const apiResponse = response.data as ApiResponse<TestPlan[]>;
    // Unwrap the API response to maintain backward compatibility
    return { ...response, data: apiResponse.data ?? [] } as AxiosResponse<
      TestPlan[]
    >;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.get(
      `/fahrschule/test-plans/${id}`,
      params
    );
    const apiResponse = response.data as ApiResponse<TestPlan>;
    // Unwrap the API response to maintain backward compatibility
    return { ...response, data: apiResponse.data } as AxiosResponse<TestPlan>;
  },
  create: async (data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.post(`/fahrschule/test-plans`, data);
    const apiResponse = response.data as ApiResponse<TestPlan>;
    // Unwrap the API response to maintain backward compatibility
    return { ...response, data: apiResponse.data } as AxiosResponse<TestPlan>;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TestPlan>> => {
    const response = await accountApi.patch(
      `/fahrschule/test-plans/${id}`,
      data
    );
    const apiResponse = response.data as ApiResponse<TestPlan>;
    // Unwrap the API response to maintain backward compatibility
    return { ...response, data: apiResponse.data } as AxiosResponse<TestPlan>;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(`/fahrschule/test-plans`, {
      data: payload,
    });
    const apiResponse = response.data as ApiResponse<any>;
    // Unwrap the API response to maintain backward compatibility
    return { ...response, data: apiResponse.data } as AxiosResponse<any>;
  },
};
