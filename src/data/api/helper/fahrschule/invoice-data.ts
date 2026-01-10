import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  PARTIAL = 'PARTIAL',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  VOIDED = 'VOIDED',
  REFUNDED = 'REFUNDED',
}

export enum InvoiceType {
  INVOICE = 'INVOICE',
  CREDIT_NOTE = 'CREDIT_NOTE',
  REGISTRATION = 'REGISTRATION',
  ADVANCE_PAYMENT = 'ADVANCE_PAYMENT',
  SERVICE = 'SERVICE',
  STATEMENT = 'STATEMENT',
  RECEIPT = 'RECEIPT', // Quittung - payment received confirmation
}

export enum CoverageCategory {
  THEORY = 'THEORY',
  PRACTICE = 'PRACTICE',
  SPECIAL_TRIP = 'SPECIAL_TRIP',
  FEE = 'FEE',
  EXAM = 'EXAM',
  MATERIAL = 'MATERIAL',
  ALL = 'ALL',
}

// ============================================================================
// TYPES
// ============================================================================

export interface InvoiceLineItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  total: number; // Alias for line_total (for backwards compatibility)
  line_total: number; // Net amount (before tax)
  line_tax: number; // Tax amount
  category: CoverageCategory | null;
  created_at: string;
  updated_at: string;
}

export interface TrainingInvoice {
  id: string;
  student_id: string | null;
  benefactor_id: string | null;
  invoice_number: number;
  invoice_number_formatted: string | null;
  invoice_type: InvoiceType;
  status: InvoiceStatus;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  issue_date: string;
  due_date: string;
  delivery_date: string | null; // Leistungsdatum (§14 UStG)
  sent_at: string | null;
  paid_at: string | null;
  voided_at: string | null;
  void_reason: string | null;
  notes: string | null;
  original_invoice_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreditTransaction {
  id: string;
  student_id: string;
  amount: number | string;
  description: string | null;
  type: string;
  date: string | null;
  created_at: string;
}

export interface TrainingInvoiceWithItems extends TrainingInvoice {
  invoice_line_items: InvoiceLineItem[];
  credit_transactions?: CreditTransaction[];
}

export interface TrainingInvoiceWithRelations extends TrainingInvoiceWithItems {
  student: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    address?: string | null;
    postcode?: string | null;
    city?: string | null;
    salutation?: string | null;
    gender?: string | null;
  } | null;
  benefactor: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    address?: string | null;
    postcode?: string | null;
    city?: string | null;
    salutation?: string | null;
  } | null;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface VoidInvoiceRequest {
  reason: string;
}

export interface CreateCreditNoteRequest {
  reason: string;
  line_items?: {
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
    category?: CoverageCategory;
  }[];
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type FinalizeInvoiceResponse = ApiResponse<{
  invoice: TrainingInvoice;
  emailSent: boolean;
}>;

export type VoidInvoiceResponse = ApiResponse<{
  invoice: TrainingInvoice;
  emailSent: boolean;
}>;

export type CreateCreditNoteResponse = ApiResponse<{
  creditNote: TrainingInvoice;
  emailSent: boolean;
}>;

export type GetInvoiceResponse = ApiResponse<TrainingInvoiceWithRelations>;

export type ListInvoicesResponse = ApiResponse<{
  invoices: TrainingInvoiceWithRelations[];
  total: number;
  page: number;
  limit: number;
}>;

// ============================================================================
// API HELPER
// ============================================================================

const BASE_URL = '/fahrschule/invoices';

export const invoiceApiHelper = {
  /**
   * Get all invoices
   */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    status?: InvoiceStatus;
    studentId?: string;
  }): Promise<AxiosResponse<ListInvoicesResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get a single invoice by ID
   */
  getById: async (
    invoiceId: string
  ): Promise<AxiosResponse<GetInvoiceResponse>> => {
    return apiClient.get(`${BASE_URL}/${invoiceId}`);
  },

  /**
   * Get invoice PDF
   */
  getPdf: async (invoiceId: string): Promise<AxiosResponse<Blob>> => {
    return apiClient.get(`${BASE_URL}/${invoiceId}/pdf`, {
      responseType: 'blob',
    });
  },

  /**
   * Finalize invoice (DRAFT -> SENT)
   */
  finalize: async (
    invoiceId: string
  ): Promise<AxiosResponse<FinalizeInvoiceResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/finalize`);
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
   * Create credit note for an invoice
   */
  createCreditNote: async (
    invoiceId: string,
    data: CreateCreditNoteRequest
  ): Promise<AxiosResponse<CreateCreditNoteResponse>> => {
    return apiClient.post(`${BASE_URL}/${invoiceId}/credit-note`, data);
  },

  /**
   * Get student invoices
   */
  getStudentInvoices: async (
    studentId: string,
    params?: {
      page?: number;
      limit?: number;
      status?: InvoiceStatus;
    }
  ): Promise<AxiosResponse<ListInvoicesResponse>> => {
    return apiClient.get(BASE_URL, {
      params: { ...params, studentId },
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

export const INVOICE_STATUS_DISPLAY: Record<string, InvoiceStatusDisplay> = {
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
  VOIDED: {
    label: 'Storniert',
    color: 'gray',
    description: 'Rechnung wurde storniert',
  },
  REFUNDED: {
    label: 'Erstattet',
    color: 'purple',
    description: 'Rechnung wurde erstattet',
  },
};

export const getInvoiceStatusDisplay = (
  status: InvoiceStatus | string
): InvoiceStatusDisplay => {
  return (
    INVOICE_STATUS_DISPLAY[status] || {
      label: status,
      color: 'gray',
      description: '',
    }
  );
};
