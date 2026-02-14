import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum CustomerType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
}

// ============================================================================
// TYPES
// ============================================================================

// Contact info from linked contact
export interface LinkedContact {
  id: string;
  first_name: string;
  last_name: string;
  company: string | null;
  emails: Array<{ email: string; is_primary: boolean }>;
  phones: Array<{ phone: string; is_primary: boolean }>;
}

export interface Customer {
  id: string;
  business_id: string;
  customer_type: CustomerType;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  postcode: string | null;
  country: string | null;
  contact_person: string | null;
  vat_number: string | null;
  notes: string | null;
  balance: number;
  credit_limit: number | null;
  status: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
  imported_from: string | null;
  source_entity_id: string | null;
  // Contact link
  contact_id: string | null;
  contact?: LinkedContact | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CustomerWithStats extends Customer {
  _count?: {
    invoices: number;
  };
  total_invoiced?: number;
  total_paid?: number;
  balance_due?: number;
}

// ============================================================================
// REQUEST TYPES (Backend API format)
// ============================================================================

export interface CreateCustomerRequest {
  business_id: string;
  customer_type?: CustomerType;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postcode?: string;
  country?: string;
  contact_person?: string;
  vat_number?: string;
  notes?: string;
  credit_limit?: number;
  contact_id?: string; // Optional link to contact
}

export interface LinkContactRequest {
  contact_id: string;
}

export interface UpdateCustomerRequest
  extends Partial<Omit<CreateCustomerRequest, 'business_id'>> {
  status?: 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
}

export interface ImportFromStudentRequest {
  business_id: string;
  student_id: string;
  include_address?: boolean;
}

export interface ImportFromBenefactorRequest {
  business_id: string;
  benefactor_id: string;
  include_address?: boolean;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type GetCustomerResponse = ApiResponse<CustomerWithStats>;

export type ListCustomersResponse = ApiResponse<{
  customers: CustomerWithStats[];
  total: number;
  page: number;
  limit: number;
}>;

export type CreateCustomerResponse = ApiResponse<Customer>;

export type UpdateCustomerResponse = ApiResponse<Customer>;

export type ImportCustomerResponse = ApiResponse<{
  customer: Customer;
  isNew: boolean;
}>;

// ============================================================================
// API HELPER
// ============================================================================

const BASE_URL = '/standalone/customers';

export const customerApiHelper = {
  /**
   * Get all customers for a business
   */
  getAll: async (params: {
    business_id: string;
    page?: number;
    limit?: number;
    search?: string;
    customer_type?: string; // Supports comma-separated values for multi-select
    status?: string; // Supports comma-separated values for multi-select
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
  }): Promise<AxiosResponse<ListCustomersResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get a single customer by ID
   */
  getById: async (
    customerId: string,
    businessId: string
  ): Promise<AxiosResponse<GetCustomerResponse>> => {
    return apiClient.get(`${BASE_URL}/${customerId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new customer
   */
  create: async (
    data: CreateCustomerRequest
  ): Promise<AxiosResponse<CreateCustomerResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update a customer
   */
  update: async (
    customerId: string,
    data: UpdateCustomerRequest
  ): Promise<AxiosResponse<UpdateCustomerResponse>> => {
    return apiClient.patch(`${BASE_URL}/${customerId}`, data);
  },

  /**
   * Soft delete customers (supports single or multiple)
   */
  delete: async (
    customerIds: string | string[],
    _businessId?: string // kept for backward compatibility
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    const ids = Array.isArray(customerIds) ? customerIds : [customerIds];
    return apiClient.delete(BASE_URL, {
      data: { ids },
    });
  },

  /**
   * Import customer from student
   */
  importFromStudent: async (
    data: ImportFromStudentRequest
  ): Promise<AxiosResponse<ImportCustomerResponse>> => {
    return apiClient.post(`${BASE_URL}/import/student`, data);
  },

  /**
   * Import customer from benefactor
   */
  importFromBenefactor: async (
    data: ImportFromBenefactorRequest
  ): Promise<AxiosResponse<ImportCustomerResponse>> => {
    return apiClient.post(`${BASE_URL}/import/benefactor`, data);
  },

  /**
   * Get customer invoices
   */
  getInvoices: async (
    customerId: string,
    businessId: string,
    params?: {
      page?: number;
      limit?: number;
      status?: string;
    }
  ): Promise<
    AxiosResponse<ApiResponse<{ invoices: unknown[]; total: number }>>
  > => {
    return apiClient.get(`${BASE_URL}/${customerId}/invoices`, {
      params: { business_id: businessId, ...params },
    });
  },

  /**
   * Get customer stats (total invoiced, paid, balance)
   */
  getStats: async (
    customerId: string,
    businessId: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{
        total_invoiced: number;
        total_paid: number;
        balance_due: number;
        invoice_count: number;
      }>
    >
  > => {
    return apiClient.get(`${BASE_URL}/${customerId}/stats`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Get the contact linked to a customer
   */
  getContact: async (
    customerId: string
  ): Promise<AxiosResponse<ApiResponse<LinkedContact | null>>> => {
    return apiClient.get(`${BASE_URL}/${customerId}/contact`);
  },

  /**
   * Link a customer to a contact
   */
  linkContact: async (
    customerId: string,
    contactId: string
  ): Promise<AxiosResponse<ApiResponse<Customer>>> => {
    return apiClient.post(`${BASE_URL}/${customerId}/link-contact`, {
      contact_id: contactId,
    });
  },

  /**
   * Unlink a customer from its contact
   */
  unlinkContact: async (
    customerId: string
  ): Promise<AxiosResponse<ApiResponse<Customer>>> => {
    return apiClient.delete(`${BASE_URL}/${customerId}/link-contact`);
  },
};

// ============================================================================
// DISPLAY HELPERS
// ============================================================================

export const getCustomerDisplayName = (customer: Customer): string => {
  return customer.name || 'Unbekannter Kunde';
};

export const getCustomerAddress = (customer: Customer): string => {
  const parts = [
    customer.address,
    `${customer.postcode || ''} ${customer.city || ''}`.trim(),
    customer.country,
  ].filter(Boolean);
  return parts.join(', ');
};
