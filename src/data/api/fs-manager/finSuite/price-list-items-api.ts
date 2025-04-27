import type { AxiosResponse } from 'axios';
import { TPriceListItem } from 'store/fs-manager/finsuite/price-list-store';
import { priceListItemData } from '../../helper/fahrschule/finSuite/price-list-items';

type CreatePriceListItemData = Omit<
  TPriceListItem,
  'id' | 'created_at' | 'deleted_at'
>;
type UpdatePriceListItemData = Partial<TPriceListItem>;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

// Function to fetch all price list items
const getAll = async (
  params?: any
): Promise<AxiosResponse<TPriceListItem[]>> => {
  try {
    return await priceListItemData.getAll(params);
  } catch (error) {
    return handleError('Error fetching all price list items', error);
  }
};

// Function to fetch a single price list item by ID
const getOne = async (id: string): Promise<AxiosResponse<TPriceListItem>> => {
  try {
    return await priceListItemData.getOne(id);
  } catch (error) {
    return handleError(`Error fetching price list item with ID ${id}`, error);
  }
};

// Function to create a new price list item
const create = async (
  data: CreatePriceListItemData
): Promise<AxiosResponse<TPriceListItem>> => {
  try {
    return await priceListItemData.create(data);
  } catch (error) {
    return handleError('Error creating price list item', error);
  }
};

// Function to update an existing price list item
const update = async (
  id: string,
  data: UpdatePriceListItemData
): Promise<AxiosResponse<TPriceListItem>> => {
  try {
    return await priceListItemData.update(id, data);
  } catch (error) {
    return handleError(`Error updating price list item with ID ${id}`, error);
  }
};

// Function to delete one or more price list items by IDs
const deleteByIds = async (
  ids: string | string[]
): Promise<AxiosResponse<void>> => {
  try {
    return await priceListItemData.delete(ids);
  } catch (error) {
    return handleError(
      `Error deleting price list item(s) with ID(s): ${ids}`,
      error
    );
  }
};

// Consolidated PriceListItem API object
const priceListItemApi = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteByIds,
};

export default priceListItemApi;
