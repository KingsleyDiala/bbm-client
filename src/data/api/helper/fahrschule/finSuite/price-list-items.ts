import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TPriceListItem } from 'store/fs-manager/finsuite/price-list-store';

const api = new ApiCore();

export const priceListItemData = {
  // Fetch all price list items with optional query parameters
  getAll: async (
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceListItem[]>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-items`,
        params
      );
    } catch (error) {
      console.error('Failed to fetch all price list items:', error);
      throw error;
    }
  },

  // Fetch a single price list item by ID
  getOne: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TPriceListItem>> => {
    try {
      return await api.get(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-items/${id}`,
        params
      );
    } catch (error) {
      console.error(`Failed to fetch price list item with ID ${id}:`, error);
      throw error;
    }
  },

  // Create a new price list item
  create: async (
    data: Partial<TPriceListItem>
  ): Promise<AxiosResponse<TPriceListItem>> => {
    try {
      return await api.create(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-items`,
        data
      );
    } catch (error) {
      console.error('Failed to create price list item:', error);
      throw error;
    }
  },

  // Update an existing price list item
  update: async (
    id: string,
    data: Partial<TPriceListItem>
  ): Promise<AxiosResponse<TPriceListItem>> => {
    try {
      return await api.updatePatch(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-items/${id}`,
        data
      );
    } catch (error) {
      console.error(`Failed to update price list item with ID ${id}:`, error);
      throw error;
    }
  },

  // Delete one or more price list items by IDs
  delete: async (ids: string | string[]): Promise<AxiosResponse<void>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    try {
      return await api.update(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/price-list-items`,
        payload
      );
    } catch (error) {
      console.error(
        `Failed to delete price list item(s) with ID(s): ${ids}`,
        error
      );
      throw error;
    }
  },
};
