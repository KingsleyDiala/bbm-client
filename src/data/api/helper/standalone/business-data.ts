import apiClient from '@/lib/api-client';
import type { ApiResponse } from './common';

// ============================================================
// Types
// ============================================================

export interface Business {
  id: string;
  name: string;
  legal_name: string | null;
  email: string;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  postcode: string | null;
  country: string | null;
  tax_id: string | null;
  vat_number: string | null;
  registration_number: string | null;
  registration_court: string | null;
  managing_directors: string | null;
  bank_name: string | null;
  bank_iban: string | null;
  bank_bic: string | null;
  bank_account_holder: string | null;
  default_tax_rate: number;
  invoice_payment_terms_days: number;
  invoice_prefix: string;
  invoice_sequence: number;
  // Invoice default notes (auto-populate in new invoices)
  default_customer_notes: string | null;
  default_payment_terms: string | null;
  // Status
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  created_at: string;
  updated_at: string;
}

export interface InvoiceDefaultsData {
  default_customer_notes: string | null;
  default_payment_terms: string | null;
}

export interface UpdateBusinessRequest
  extends Partial<
    Omit<Business, 'id' | 'created_at' | 'updated_at' | 'invoice_sequence'>
  > {}

export interface GetBusinessResponse extends ApiResponse<Business> {}
export interface UpdateBusinessResponse extends ApiResponse<Business> {}

// ============================================================
// API Helper
// ============================================================

const STANDALONE_BASE_URL = '/standalone';

export const businessApiHelper = {
  /**
   * Get business by ID
   */
  getById: async (businessId: string): Promise<GetBusinessResponse> => {
    const response = await apiClient.get<GetBusinessResponse>(
      `${STANDALONE_BASE_URL}/businesses/${businessId}`
    );
    return response.data;
  },

  /**
   * Update business settings
   */
  update: async (
    businessId: string,
    data: UpdateBusinessRequest
  ): Promise<UpdateBusinessResponse> => {
    const response = await apiClient.patch<UpdateBusinessResponse>(
      `${STANDALONE_BASE_URL}/businesses/${businessId}`,
      data
    );
    return response.data;
  },

  /**
   * Get invoice defaults (convenience method)
   */
  getInvoiceDefaults: async (
    businessId: string
  ): Promise<InvoiceDefaultsData> => {
    const response = await businessApiHelper.getById(businessId);
    return {
      default_customer_notes: response.data.default_customer_notes,
      default_payment_terms: response.data.default_payment_terms,
    };
  },

  /**
   * Update invoice defaults (convenience method)
   */
  updateInvoiceDefaults: async (
    businessId: string,
    data: InvoiceDefaultsData
  ): Promise<UpdateBusinessResponse> => {
    return businessApiHelper.update(businessId, data);
  },
};
