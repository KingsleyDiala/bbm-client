import { TPriceListEntryType } from '../../helper/fahrschule/finSuite/price-list-products';
import { priceListEntryTypeService } from '../../helper/fahrschule/static-data/entry-type';
import type { AxiosResponse } from 'axios';

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

// Function to fetch all price list entry types
const getAll = async (): Promise<AxiosResponse<TPriceListEntryType[]>> => {
  try {
    return await priceListEntryTypeService.fetchAll();
  } catch (error) {
    return handleError('Error fetching all price list entry types', error);
  }
};

// Function to fetch a single price list entry type by ID
const getById = async (
  id: number
): Promise<AxiosResponse<TPriceListEntryType>> => {
  try {
    return await priceListEntryTypeService.fetchById(id);
  } catch (error) {
    return handleError(
      `Error fetching price list entry type with ID ${id}`,
      error
    );
  }
};

// Consolidated PriceListEntryType API object with getter functions
const priceListEntryTypeApi = {
  getAll,
  getById,
};

export default priceListEntryTypeApi;
