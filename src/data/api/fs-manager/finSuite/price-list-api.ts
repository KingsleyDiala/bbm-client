import { priceListData } from '../../helper/fahrschule/finSuite/price-list';
import type { AxiosResponse } from 'axios';
import type { TPriceList } from 'store/fs-manager/finsuite/price-list-store';

type CreatePriceListData = Omit<
  TPriceList,
  'id' | 'created_at' | 'deleted_at' | 'students' | 'items'
>;
type UpdatePriceListData = Partial<TPriceList>;

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

// Function to fetch all price lists
const getAll = async (): Promise<AxiosResponse<TPriceList[]>> => {
  try {
    return await priceListData.getAll();
  } catch (error) {
    return handleError('Error fetching all price lists', error);
  }
};

// Function to fetch a single price list by ID
const getOne = async (id: number): Promise<AxiosResponse<TPriceList>> => {
  try {
    return await priceListData.getOne(id);
  } catch (error) {
    return handleError(`Error fetching price list with ID ${id}`, error);
  }
};

// Function to create a new price list
const create = async (
  data: CreatePriceListData
): Promise<AxiosResponse<TPriceList>> => {
  try {
    return await priceListData.create(data);
  } catch (error) {
    return handleError('Error creating price list', error);
  }
};

// Function to update an existing price list
const update = async (
  id: number,
  data: UpdatePriceListData
): Promise<AxiosResponse<TPriceList>> => {
  try {
    return await priceListData.update(id, data);
  } catch (error) {
    return handleError(`Error updating price list with ID ${id}`, error);
  }
};

// Function to delete one or more price lists by IDs
const deleteByIds = async (
  ids: number | number[]
): Promise<AxiosResponse<void>> => {
  try {
    return await priceListData.delete(ids);
  } catch (error) {
    return handleError(
      `Error deleting price list(s) with ID(s): ${ids}`,
      error
    );
  }
};

// Consolidated PriceList API object
const priceListApi = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteByIds,
};

export default priceListApi;
