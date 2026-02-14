import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum StandaloneInvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  VOID = 'VOID',
}

export enum StandaloneInvoiceType {
  INVOICE = 'INVOICE',
  CREDIT_NOTE = 'CREDIT_NOTE',
  QUOTE = 'QUOTE',
  RECEIPT = 'RECEIPT',
}

// ============================================================================
// UTILITY FUNCTIONS & CONSTANTS
// ============================================================================

export const STANDALONE_INVOICE_STATUS_COLORS: Record<
  string,
  'secondary' | 'info' | 'success' | 'danger' | 'warning' | 'primary'
> = {
  DRAFT: 'secondary',
  SENT: 'info',
  VIEWED: 'primary',
  PARTIAL: 'warning',
  PAID: 'success',
  OVERDUE: 'danger',
  VOID: 'secondary',
};

export const isInvoiceVoided = (
  status: StandaloneInvoiceStatus | string
): boolean => {
  return status === StandaloneInvoiceStatus.VOID;
};

// ============================================================================
// TYPES
// ============================================================================

export interface StandaloneLineItem {
  id: string;
  invoice_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  discount_percent: number;
  line_subtotal: number;
  line_discount: number;
  line_tax: number;
  line_total: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  product?: {
    id: string;
    name: string;
    sku: string | null;
  } | null;
}

export interface StandaloneInvoice {
  id: string;
  business_id: string;
  customer_id: string;
  // Invoice number fields
  invoice_number: number;
  invoice_prefix: string;
  invoice_year: number;
  invoice_sequence: number;
  invoice_number_formatted: string;
  invoice_type: StandaloneInvoiceType;
  status: StandaloneInvoiceStatus;
  currency: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  issue_date: string;
  due_date: string;
  delivery_date: string | null;
  sent_at: string | null;
  viewed_at: string | null;
  paid_at: string | null;
  voided_at: string | null;
  void_reason: string | null;
  notes: string | null;
  internal_notes: string | null;
  payment_terms: string | null;
  footer_text: string | null;
  original_invoice_id: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  pdf_file_id: string | null;
  // Sender information
  sender_preset_id: string | null;
  sender_name: string | null;
  sender_phone: string | null;
  sender_address: string | null;
  created_at: string;
  updated_at: string;
}

export interface StandaloneInvoiceWithItems extends StandaloneInvoice {
  line_items: StandaloneLineItem[];
}

// Customer data as returned by the list endpoint (minimal fields)
export interface StandaloneInvoiceCustomer {
  id: string;
  name: string;
  email: string | null;
}

// Customer data as returned by the detail endpoint (full fields)
export interface StandaloneInvoiceCustomerFull {
  id: string;
  name: string;
  email: string | null;
  address: string | null;
  city: string | null;
  postcode: string | null;
  country: string | null;
  vat_number: string | null;
}

export interface StandaloneInvoiceWithRelations
  extends StandaloneInvoiceWithItems {
  customer: StandaloneInvoiceCustomer;
  business: {
    id: string;
    name: string;
  };
  pdf_file?: {
    id: string;
    file_name: string;
    bucket: string;
  } | null;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface CreateStandaloneInvoiceRequest {
  business_id: string;
  customer_id: string;
  invoice_type?: StandaloneInvoiceType;
  currency?: string;
  issue_date?: string;
  due_date?: string;
  delivery_date?: string;
  notes?: string;
  internal_notes?: string;
  payment_terms?: string;
  footer_text?: string;
  // Sender information
  sender_preset_id?: string;
  sender_name?: string;
  sender_phone?: string;
  sender_address?: string;
  // Bank account information
  bank_account_preset_id?: string;
  line_items: {
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
    discount_percent?: number;
    sort_order?: number;
  }[];
}

export interface UpdateStandaloneInvoiceRequest {
  business_id: string;
  customer_id?: string;
  issue_date?: string;
  due_date?: string;
  delivery_date?: string;
  notes?: string;
  internal_notes?: string;
  payment_terms?: string;
  footer_text?: string;
}

export interface VoidInvoiceRequest {
  business_id: string;
  reason: string;
}

export interface CreateCreditNoteRequest {
  business_id: string;
  reason: string;
  line_items?: {
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
  }[];
}

export interface RecordPaymentRequest {
  business_id: string;
  amount: number;
  payment_method: string;
  payment_reference?: string;
  payment_date?: string;
  notes?: string;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type GetInvoiceResponse = ApiResponse<StandaloneInvoiceWithRelations>;

// The actual API response format from the backend
export interface ListInvoicesApiResponse {
  success: boolean;
  data: StandaloneInvoiceWithRelations[];
  total: number;
}

export type ListInvoicesResponse = ListInvoicesApiResponse;

export type CreateInvoiceResponse = ApiResponse<StandaloneInvoiceWithRelations>;

export type UpdateInvoiceResponse = ApiResponse<StandaloneInvoiceWithRelations>;

export type FinalizeInvoiceResponse = ApiResponse<{
  invoice: StandaloneInvoice;
  emailSent: boolean;
}>;

export type VoidInvoiceResponse = ApiResponse<{
  invoice: StandaloneInvoice;
}>;

export type CreateCreditNoteResponse = ApiResponse<{
  creditNote: StandaloneInvoice;
}>;

export type RecordPaymentResponse = ApiResponse<{
  invoice: StandaloneInvoice;
  amountPaid: number;
}>;

export interface MarkPaidRequest {
  business_id: string;
  payment_method: string;
  payment_reference?: string;
  amount?: number;
}

export type MarkPaidResponse = ApiResponse<StandaloneInvoiceWithRelations>;

export interface PaymentLinkResult {
  paymentUrl: string;
  expiresAt: string;
}

export type CreatePaymentLinkResponse = ApiResponse<PaymentLinkResult>;

// ============================================================================
// LINE ITEM TYPES
// ============================================================================

export interface AddLineItemRequest {
  business_id: string;
  product_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate?: number;
  discount_percent?: number;
  sort_order?: number;
}

export interface UpdateLineItemRequest {
  business_id: string;
  product_id?: string;
  description?: string;
  quantity?: number;
  unit_price?: number;
  tax_rate?: number;
  discount_percent?: number;
  sort_order?: number;
}

export type LineItemResponse = ApiResponse<{
  lineItem: StandaloneLineItem;
  invoice: StandaloneInvoice;
}>;

// ============================================================================
// API HELPER
// ============================================================================

const BASE_URL = '/standalone/invoices';

export const standaloneInvoiceApiHelper = {
  // ============================================================================
  // INVOICE CRUD
  // ============================================================================

  /**
   * Get all invoices for a business
   */
  getAll: async (params: {
    business_id: string;
    page?: number;
    limit?: number;
    status?: StandaloneInvoiceStatus;
    customer_id?: string;
    invoice_type?: StandaloneInvoiceType;
    from_date?: string;
    to_date?: string;
    search?: string;
  }): Promise<AxiosResponse<ListInvoicesResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get a single invoice by ID
   */
  getById: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<GetInvoiceResponse>> => {
    return apiClient.get(`${BASE_URL}/${invoiceId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new invoice
   */
  create: async (
    data: CreateStandaloneInvoiceRequest
  ): Promise<AxiosResponse<CreateInvoiceResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update an invoice (DRAFT only)
   */
  update: async (
    invoiceId: string,
    data: UpdateStandaloneInvoiceRequest
  ): Promise<AxiosResponse<UpdateInvoiceResponse>> => {
    return apiClient.put(`${BASE_URL}/${invoiceId}`, data);
  },

  /**
   * Delete an invoice (DRAFT only)
   */
  delete: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    return apiClient.delete(`${BASE_URL}/${invoiceId}`, {
      data: { business_id: businessId },
    });
  },

  // ============================================================================
  // LINE ITEMS
  // ============================================================================

  /**
   * Add a line item to an invoice
   */
  addLineItem: async (
    invoiceId: string,
    data: AddLineItemRequest
  ): Promise<AxiosResponse<LineItemResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/line-items`, data);
  },

  /**
   * Update a line item
   */
  updateLineItem: async (
    invoiceId: string,
    lineItemId: string,
    data: UpdateLineItemRequest
  ): Promise<AxiosResponse<LineItemResponse>> => {
    return apiClient.put(
      `${BASE_URL}/${invoiceId}/line-items/${lineItemId}`,
      data
    );
  },

  /**
   * Delete a line item
   */
  deleteLineItem: async (
    invoiceId: string,
    lineItemId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<{ invoice: StandaloneInvoice }>>> => {
    return apiClient.delete(
      `${BASE_URL}/${invoiceId}/line-items/${lineItemId}`,
      {
        data: { business_id: businessId },
      }
    );
  },

  // ============================================================================
  // LIFECYCLE
  // ============================================================================

  /**
   * Finalize invoice (DRAFT -> SENT)
   */
  finalize: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<FinalizeInvoiceResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/finalize`, {
      business_id: businessId,
    });
  },

  /**
   * Mark invoice as viewed
   */
  markViewed: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<StandaloneInvoice>>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/mark-viewed`, {
      business_id: businessId,
    });
  },

  /**
   * Void an invoice
   */
  void: async (
    invoiceId: string,
    data: VoidInvoiceRequest
  ): Promise<AxiosResponse<VoidInvoiceResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/void`, data);
  },

  /**
   * Mark invoice as paid
   */
  markPaid: async (
    invoiceId: string,
    data: MarkPaidRequest
  ): Promise<AxiosResponse<MarkPaidResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/mark-paid`, data);
  },

  /**
   * Create credit note for an invoice
   */
  createCreditNote: async (
    invoiceId: string,
    data: CreateCreditNoteRequest
  ): Promise<AxiosResponse<CreateCreditNoteResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/credit-note`, data);
  },

  // ============================================================================
  // PDF
  // ============================================================================

  /**
   * Get invoice PDF
   */
  getPdf: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<Blob>> => {
    return apiClient.get(`${BASE_URL}/${invoiceId}/pdf`, {
      params: { business_id: businessId },
      responseType: 'blob',
    });
  },

  /**
   * Send invoice by email
   * @param invoiceId - The invoice ID
   * @param businessId - The business ID
   * @param email - Optional custom email address (if not provided, sends to customer's email)
   */
  sendEmail: async (
    invoiceId: string,
    businessId: string,
    email?: string
  ): Promise<AxiosResponse<ApiResponse<{ emailSent: boolean }>>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/send`, {
      business_id: businessId,
      ...(email && { email }),
    });
  },

  // ============================================================================
  // PAYMENTS
  // ============================================================================

  /**
   * Record a payment
   */
  recordPayment: async (
    invoiceId: string,
    data: RecordPaymentRequest
  ): Promise<AxiosResponse<RecordPaymentResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/record-payment`, data);
  },

  /**
   * Get payment status
   */
  getPaymentStatus: async (
    invoiceId: string,
    businessId: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{
        status: string;
        amount_paid: number;
        balance_due: number;
        payment_method: string | null;
        payment_reference: string | null;
      }>
    >
  > => {
    return apiClient.get(`${BASE_URL}/${invoiceId}/payment-status`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create Stripe payment link
   */
  createStripePaymentLink: async (
    invoiceId: string,
    businessId: string
  ): Promise<AxiosResponse<CreatePaymentLinkResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/stripe/create-link`, {
      business_id: businessId,
    });
  },

  /**
   * Create PayPal order
   */
  createPayPalOrder: async (
    invoiceId: string,
    businessId: string
  ): Promise<
    AxiosResponse<
      ApiResponse<{ orderId: string; approvalUrl: string; expiresAt: string }>
    >
  > => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/paypal/create-order`, {
      business_id: businessId,
    });
  },
};

// ============================================================================
// STATUS DISPLAY HELPERS
// ============================================================================

export interface InvoiceStatusDisplay {
  label: string;
  color: 'gray' | 'yellow' | 'blue' | 'green' | 'red' | 'orange' | 'purple';
  description: string;
}

/**
 * Fallback status display values in German.
 * NOTE: These are fallback values only. The UI should use translation keys
 * via the t() function (e.g., t('statuses.DRAFT')) for proper i18n support.
 * See columns.tsx getStatusBadge() for the correct pattern.
 */
export const STANDALONE_INVOICE_STATUS_DISPLAY: Record<
  string,
  InvoiceStatusDisplay
> = {
  DRAFT: {
    label: 'Entwurf',
    color: 'gray',
    description: 'Rechnung wird erstellt',
  },
  SENT: {
    label: 'Versendet',
    color: 'blue',
    description: 'Rechnung wurde versendet',
  },
  VIEWED: {
    label: 'Angesehen',
    color: 'blue',
    description: 'Rechnung wurde angesehen',
  },
  PARTIAL: {
    label: 'Teilweise bezahlt',
    color: 'yellow',
    description: 'Teilzahlung erhalten',
  },
  PAID: {
    label: 'Bezahlt',
    color: 'green',
    description: 'Vollständig bezahlt',
  },
  OVERDUE: {
    label: 'Überfällig',
    color: 'red',
    description: 'Zahlung überfällig',
  },
  VOID: {
    label: 'Storniert',
    color: 'gray',
    description: 'Rechnung wurde storniert',
  },
};

export const getInvoiceStatusDisplay = (
  status: StandaloneInvoiceStatus | string
): InvoiceStatusDisplay => {
  return (
    STANDALONE_INVOICE_STATUS_DISPLAY[status] || {
      label: status,
      color: 'gray',
      description: '',
    }
  );
};
