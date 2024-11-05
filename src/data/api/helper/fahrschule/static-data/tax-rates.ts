import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TTaxRate } from 'store/fs-manager/types';

const api = new ApiCore();
const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tax-rates`;

export const taxRateService = {
  // Fetch all tax rates with optional query parameters
  fetchAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TTaxRate[]>> => {
    try {
      return await api.get(BASE_URL, params);
    } catch (error) {
      console.error('Error fetching all tax rates:', error);
      throw new Error('Unable to fetch all tax rates.');
    }
  },

  // Fetch a single tax rate by ID
  fetchById: async (
    id: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TTaxRate>> => {
    try {
      return await api.get(`${BASE_URL}/${id}`, params);
    } catch (error) {
      console.error(`Error fetching tax rate with ID ${id}:`, error);
      throw new Error(`Unable to fetch tax rate with ID ${id}.`);
    }
  },
};
