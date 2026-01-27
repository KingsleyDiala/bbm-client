import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// TYPES
// ============================================================================

export interface SenderPreset {
  id: string;
  business_id: string;
  name: string;
  sender_name: string;
  phone: string | null;
  address: string;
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
 * Combined sender option for dropdown (company settings + presets)
 */
export interface SenderOption {
  id: string;
  type: 'company' | 'preset';
  name: string;
  sender_name: string;
  phone: string | null;
  address: string;
  is_default: boolean;
  logo_url: string | null;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface CreateSenderPresetRequest {
  business_id: string;
  name: string;
  sender_name: string;
  phone?: string | null;
  address: string;
  is_default?: boolean;
}

export interface UpdateSenderPresetRequest
  extends Partial<Omit<CreateSenderPresetRequest, 'business_id'>> {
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

export type GetSenderPresetResponse = ApiResponse<SenderPreset>;

export type ListSenderPresetsResponse = ApiResponse<SenderPreset[]>;

export type ListSenderOptionsResponse = ApiResponse<SenderOption[]>;

export type CreateSenderPresetResponse = ApiResponse<SenderPreset>;

export type UpdateSenderPresetResponse = ApiResponse<SenderPreset>;

// ============================================================================
// API HELPER - SENDER PRESETS
// ============================================================================

const BASE_URL = '/standalone/sender-presets';

export const senderPresetApiHelper = {
  /**
   * Get all sender presets for a business
   */
  getAll: async (params: {
    business_id: string;
  }): Promise<AxiosResponse<ListSenderPresetsResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get all sender options (company settings + custom presets) for dropdown
   */
  getOptions: async (params: {
    business_id: string;
  }): Promise<AxiosResponse<ListSenderOptionsResponse>> => {
    return apiClient.get(`${BASE_URL}/options`, { params });
  },

  /**
   * Get a single sender preset by ID
   */
  getById: async (
    presetId: string,
    businessId: string
  ): Promise<AxiosResponse<GetSenderPresetResponse>> => {
    return apiClient.get(`${BASE_URL}/${presetId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new sender preset
   */
  create: async (
    data: CreateSenderPresetRequest
  ): Promise<AxiosResponse<CreateSenderPresetResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update a sender preset
   */
  update: async (
    presetId: string,
    data: UpdateSenderPresetRequest
  ): Promise<AxiosResponse<UpdateSenderPresetResponse>> => {
    return apiClient.patch(`${BASE_URL}/${presetId}`, data);
  },

  /**
   * Soft delete a sender preset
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
  ): Promise<AxiosResponse<UpdateSenderPresetResponse>> => {
    return apiClient.post(`${BASE_URL}/${presetId}/default`, {
      business_id: businessId,
    });
  },
};
