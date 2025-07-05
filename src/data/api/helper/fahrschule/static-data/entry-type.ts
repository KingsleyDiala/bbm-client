import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TPriceListEntryType } from '../finSuite/price-list-products';

const api = new ApiCore();
const BASE_URL = `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-entry-types`;

export const priceListEntryTypeService = {
  // Fetch all price list entry types with optional query parameters
  fetchAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceListEntryType[]>> => {
    try {
      return await api.get(BASE_URL, params);
    } catch (error) {
      console.error('Error fetching all price list entry types:', error);
      throw new Error('Unable to fetch all price list entry types.');
    }
  },

  // Fetch a single price list entry type by ID
  fetchById: async (
    id: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceListEntryType>> => {
    try {
      return await api.get(`${BASE_URL}/${id}`, params);
    } catch (error) {
      console.error(
        `Error fetching price list entry type with ID ${id}:`,
        error
      );
      throw new Error(`Unable to fetch price list entry type with ID ${id}.`);
    }
  },
};
