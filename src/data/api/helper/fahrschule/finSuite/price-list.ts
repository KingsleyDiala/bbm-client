import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TPriceList } from 'store/fs-manager/finsuite/price-list-store';

const api = new ApiCore();

export const priceListData = {
  // Fetch all price lists with optional query parameters
  getAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceList[]>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-lists`,
        params
      );
    } catch (error) {
      console.error('Failed to fetch all price lists:', error);
      throw error;
    }
  },

  // Fetch a single price list by ID
  getOne: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceList>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-lists/${id}`,
        params
      );
    } catch (error) {
      console.error(`Failed to fetch price list with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new price list
  create: async (
    data: Partial<TPriceList>
  ): Promise<AxiosResponse<TPriceList>> => {
    try {
      return await api.create(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-lists`,
        data
      );
    } catch (error) {
      console.error('Failed to create price list:', error);
      throw error;
    }
  },

  // Update an existing price list
  update: async (
    id: string,
    data: Partial<TPriceList>
  ): Promise<AxiosResponse<TPriceList>> => {
    try {
      return await api.updatePatch(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-lists/${id}`,
        data
      );
    } catch (error) {
      console.error(`Failed to update price list with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete one or more price lists by IDs
  delete: async (ids: string | string[]): Promise<AxiosResponse<void>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    try {
      return await api.create(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-lists`,
        payload
      );
    } catch (error) {
      console.error(`Failed to delete price list(s) with ID(s): ${ids}`, error);
      throw error;
    }
  },
};
