import { taxRateService } from '../../helper/fahrschule/static-data/tax-rates';
import type { AxiosResponse } from 'axios';
import { TTaxRate } from 'store/fs-manager/types';

// Centralized error handler for API calls
const handleError = (message: string, error: unknown): never => {
  console.error(`${message}:`, error);
  throw error;
};

// Function to fetch all tax rates
const getAll = async (): Promise<AxiosResponse<TTaxRate[]>> => {
  try {
    return await taxRateService.fetchAll();
  } catch (error) {
    return handleError('Error fetching all tax rates', error);
  }
};

// Function to fetch a single tax rate by ID
const getById = async (id: number): Promise<AxiosResponse<TTaxRate>> => {
  try {
    return await taxRateService.fetchById(id);
  } catch (error) {
    return handleError(`Error fetching tax rate with ID ${id}`, error);
  }
};

// Consolidated TaxRate API object with getter functions
const taxRateApi = {
  getAll,
  getById,
};

export default taxRateApi;
