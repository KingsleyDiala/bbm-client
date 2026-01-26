import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// TYPES
// ============================================================================

export interface BankAccountPreset {
  id: string;
  business_id: string;
  name: string;
  bank_name: string;
  iban: string;
  bic: string | null;
  account_holder: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  business?: {
    id: string;
    name: string;
  };
}

/**
 * Combined bank account option for dropdown (company settings + presets)
 */
export interface BankAccountOption {
  id: string;
  type: 'company' | 'preset';
  name: string;
  bank_name: string;
  iban: string;
  bic: string | null;
  account_holder: string;
  is_default: boolean;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface CreateBankAccountPresetRequest {
  business_id: string;
  name: string;
  bank_name: string;
  iban: string;
  bic?: string | null;
  account_holder: string;
  is_default?: boolean;
}

export interface UpdateBankAccountPresetRequest
  extends Partial<Omit<CreateBankAccountPresetRequest, 'business_id'>> {
  business_id: string;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export type GetBankAccountPresetResponse = ApiResponse<BankAccountPreset>;

export type ListBankAccountPresetsResponse = ApiResponse<BankAccountPreset[]>;

export type ListBankAccountOptionsResponse = ApiResponse<BankAccountOption[]>;

export type CreateBankAccountPresetResponse = ApiResponse<BankAccountPreset>;

export type UpdateBankAccountPresetResponse = ApiResponse<BankAccountPreset>;

// ============================================================================
// API HELPER - BANK ACCOUNT PRESETS
// ============================================================================

const BASE_URL = '/standalone/bank-account-presets';

export const bankAccountPresetApiHelper = {
  /**
   * Get all bank account presets for a business
   */
  getAll: async (params: {
    business_id: string;
  }): Promise<AxiosResponse<ListBankAccountPresetsResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get all bank account options (company settings + custom presets) for dropdown
   */
  getOptions: async (params: {
    business_id: string;
  }): Promise<AxiosResponse<ListBankAccountOptionsResponse>> => {
    return apiClient.get(`${BASE_URL}/options`, { params });
  },

  /**
   * Get a single bank account preset by ID
   */
  getById: async (
    presetId: string,
    businessId: string
  ): Promise<AxiosResponse<GetBankAccountPresetResponse>> => {
    return apiClient.get(`${BASE_URL}/${presetId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new bank account preset
   */
  create: async (
    data: CreateBankAccountPresetRequest
  ): Promise<AxiosResponse<CreateBankAccountPresetResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update a bank account preset
   */
  update: async (
    presetId: string,
    data: UpdateBankAccountPresetRequest
  ): Promise<AxiosResponse<UpdateBankAccountPresetResponse>> => {
    return apiClient.patch(`${BASE_URL}/${presetId}`, data);
  },

  /**
   * Soft delete a bank account preset
   */
  delete: async (
    presetId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    return apiClient.delete(`${BASE_URL}/${presetId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Set a preset as the default
   */
  setDefault: async (
    presetId: string,
    businessId: string
  ): Promise<AxiosResponse<UpdateBankAccountPresetResponse>> => {
    return apiClient.post(`${BASE_URL}/${presetId}/default`, {
      business_id: businessId,
    });
  },
};
