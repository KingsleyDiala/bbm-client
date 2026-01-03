import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type {
  TPriceList,
  TPriceListItem,
} from 'store/fs-manager/finsuite/price-list-store';

export const priceListProductData = {
  // Fetch all price lists with optional query parameters
  getAll: async (params?: {
    id?: string;
    category?: PriceListProductsCategory;
    categories?: PriceListProductsCategory[];
    name?: string;
    search?: string;
    includeItems?: boolean;
  }): Promise<AxiosResponse<TPriceListEntryType[]>> => {
    try {
      return await accountApi.get(`/fahrschule/price-list-entry-types`, params);
    } catch (error) {
      console.error('Failed to fetch all price lists:', error);
      throw error;
    }
  },

  // Fetch a single price list by ID
  getOne: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceListEntryType>> => {
    try {
      return await accountApi.get(
        `/fahrschule/price-list-entry-types/${id}`,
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
  ): Promise<AxiosResponse<TPriceListEntryType>> => {
    try {
      return await accountApi.post(`/fahrschule/price-list-entry-types`, data);
    } catch (error) {
      console.error('Failed to create price list:', error);
      throw error;
    }
  },

  // Update an existing price list
  update: async (
    id: string,
    data: Partial<TPriceList>
  ): Promise<AxiosResponse<TPriceListEntryType>> => {
    try {
      return await accountApi.patch(
        `/fahrschule/price-list-entry-types/${id}`,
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
      return await accountApi.delete(
        `/fahrschule/price-list-entry-types`,
        payload
      );
    } catch (error) {
      console.error(`Failed to delete price list(s) with ID(s): ${ids}`, error);
      throw error;
    }
  },
};

export type TPriceListEntryType = {
  id: string;
  name: string;
  description?: string | null;
  created_at: string;
  archived_at?: string | null;
  deleted_at?: string | null;
  category: PriceListProductsCategory;
  updated_at?: string | null;
  price_list_items: TPriceListItem[];
};

export enum PriceListProductsCategory {
  THEORY = 'THEORY',
  PRACTICE = 'PRACTICE',
  EXAM = 'EXAM',
  SPECIAL_TRIP = 'SPECIAL_TRIP',
  FEE = 'FEE',
  MISSING = 'MISSING',
  MATERIAL = 'MATERIAL',
  OTHER = 'OTHER',
}
