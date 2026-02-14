import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// TYPES
// ============================================================================

export interface BusinessBranding {
  id: string;
  business_id: string;
  logo_file_id: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  invoice_header_text: string | null;
  invoice_footer_text: string | null;
  invoice_terms_text: string | null;
  invoice_payment_instructions: string | null;
  email_signature: string | null;
  created_at: string;
  updated_at: string;
  logo_file?: {
    id: string;
    file_name: string;
    bucket: string;
    type: string;
    size: number;
  } | null;
}

export interface PaymentSettings {
  id: string;
  stripe_enabled: boolean;
  stripe_publishable_key: string | null;
  has_stripe_secret: boolean;
  paypal_enabled: boolean;
  paypal_client_id: string | null;
  has_paypal_secret: boolean;
  paypal_mode: 'sandbox' | 'live' | null;
  bank_transfer_enabled: boolean;
  payment_link_expiry_hours: number;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface UpdateBrandingRequest {
  business_id: string;
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
  invoice_header_text?: string;
  invoice_footer_text?: string;
  invoice_terms_text?: string;
  invoice_payment_instructions?: string;
  email_signature?: string;
}

export interface UpdatePaymentSettingsRequest {
  business_id: string;
  stripe_enabled?: boolean;
  stripe_publishable_key?: string;
  stripe_secret_key?: string;
  paypal_enabled?: boolean;
  paypal_client_id?: string;
  paypal_secret?: string;
  paypal_mode?: 'sandbox' | 'live';
  bank_transfer_enabled?: boolean;
  payment_link_expiry_hours?: number;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type GetBrandingResponse = ApiResponse<BusinessBranding | null>;

export type UpdateBrandingResponse = ApiResponse<BusinessBranding>;

export type GetPaymentSettingsResponse = ApiResponse<PaymentSettings | null>;

export type UpdatePaymentSettingsResponse = ApiResponse<PaymentSettings>;

// ============================================================================
// API HELPER
// ============================================================================

const BASE_URL = '/standalone/branding';

export const brandingApiHelper = {
  // ============================================================================
  // BRANDING
  // ============================================================================

  /**
   * Get branding for a business
   */
  getBranding: async (
    businessId: string
  ): Promise<AxiosResponse<GetBrandingResponse>> => {
    return apiClient.get(BASE_URL, {
      params: { business_id: businessId },
    });
  },

  /**
   * Update branding for a business
   */
  updateBranding: async (
    data: UpdateBrandingRequest
  ): Promise<AxiosResponse<UpdateBrandingResponse>> => {
    return apiClient.put(BASE_URL, data);
  },

  /**
   * Upload logo
   */
  uploadLogo: async (
    businessId: string,
    file: File
  ): Promise<AxiosResponse<UpdateBrandingResponse>> => {
    const formData = new FormData();
    formData.append('business_id', businessId);
    formData.append('logo', file);

    return apiClient.post(`${BASE_URL}/logo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Remove logo
   */
  removeLogo: async (
    businessId: string
  ): Promise<AxiosResponse<UpdateBrandingResponse>> => {
    return apiClient.delete(`${BASE_URL}/logo`, {
      data: { business_id: businessId },
    });
  },

  // ============================================================================
  // PAYMENT SETTINGS
  // ============================================================================

  /**
   * Get payment settings for a business
   */
  getPaymentSettings: async (
    businessId: string
  ): Promise<AxiosResponse<GetPaymentSettingsResponse>> => {
    return apiClient.get(`${BASE_URL}/payment-settings`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Update payment settings for a business
   */
  updatePaymentSettings: async (
    data: UpdatePaymentSettingsRequest
  ): Promise<AxiosResponse<UpdatePaymentSettingsResponse>> => {
    return apiClient.put(`${BASE_URL}/payment-settings`, data);
  },

  /**
   * Test Stripe connection
   */
  testStripeConnection: async (
    businessId: string
  ): Promise<
    AxiosResponse<ApiResponse<{ connected: boolean; accountId?: string }>>
  > => {
    return apiClient.post(`${BASE_URL}/payment-settings/test-stripe`, {
      business_id: businessId,
    });
  },

  /**
   * Test PayPal connection
   */
  testPayPalConnection: async (
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<{ connected: boolean }>>> => {
    return apiClient.post(`${BASE_URL}/payment-settings/test-paypal`, {
      business_id: businessId,
    });
  },
};

// ============================================================================
// DISPLAY HELPERS
// ============================================================================

export const DEFAULT_BRANDING = {
  primary_color: '#1a56db',
  secondary_color: '#6b7280',
  accent_color: '#059669',
};

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'stripe', label: 'Stripe', icon: 'credit-card' },
  { value: 'paypal', label: 'PayPal', icon: 'paypal' },
  { value: 'bank_transfer', label: 'Banküberweisung', icon: 'bank' },
];

export const PAYPAL_MODE_OPTIONS = [
  { value: 'sandbox', label: 'Sandbox (Test)' },
  { value: 'live', label: 'Live (Produktion)' },
];

export const getPaymentMethodLabel = (method: string): string => {
  const option = PAYMENT_METHOD_OPTIONS.find((opt) => opt.value === method);
  return option?.label || method;
};

export const formatExpiryHours = (hours: number): string => {
  if (hours < 24) {
    return `${hours} Stunden`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  if (remainingHours === 0) {
    return `${days} ${days === 1 ? 'Tag' : 'Tage'}`;
  }
  return `${days} ${days === 1 ? 'Tag' : 'Tage'} ${remainingHours} Stunden`;
};
