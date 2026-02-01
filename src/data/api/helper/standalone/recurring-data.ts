import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum RecurrenceFrequency {
  WEEKLY = 'WEEKLY',
  BIWEEKLY = 'BIWEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  SEMI_ANNUALLY = 'SEMI_ANNUALLY',
  ANNUALLY = 'ANNUALLY',
  CUSTOM = 'CUSTOM',
}

export enum RecurringScheduleStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

// ============================================================================
// TYPES
// ============================================================================

export interface RecurringScheduleItem {
  id: string;
  schedule_id: string;
  product_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  discount_percent: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  product?: {
    id: string;
    name: string;
    sku: string | null;
  } | null;
}

export interface RecurringSchedule {
  id: string;
  business_id: string;
  customer_id: string;
  name: string;
  description: string | null;
  frequency: RecurrenceFrequency;
  interval: number;
  start_date: string;
  end_date: string | null;
  next_run_date: string | null;
  last_run_date: string | null;
  run_count: number;
  max_runs: number | null;
  status: RecurringScheduleStatus;
  invoice_prefix: string | null;
  payment_terms: string | null;
  notes: string | null;
  internal_notes: string | null;
  auto_send: boolean;
  days_before_due: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface RecurringScheduleWithItems extends RecurringSchedule {
  items: RecurringScheduleItem[];
}

export interface RecurringScheduleWithRelations
  extends RecurringScheduleWithItems {
  customer: {
    id: string;
    display_name: string;
    company_name: string | null;
    email: string | null;
  };
  business: {
    id: string;
    name: string;
  };
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

export interface CreateRecurringScheduleRequest {
  business_id: string;
  customer_id: string;
  name: string;
  description?: string;
  frequency: RecurrenceFrequency;
  interval?: number;
  start_date: string;
  end_date?: string;
  max_runs?: number;
  invoice_prefix?: string;
  payment_terms?: string;
  notes?: string;
  internal_notes?: string;
  auto_send?: boolean;
  days_before_due?: number;
  items: {
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
    discount_percent?: number;
    sort_order?: number;
  }[];
}

export interface UpdateRecurringScheduleRequest {
  business_id: string;
  customer_id?: string;
  name?: string;
  description?: string;
  frequency?: RecurrenceFrequency;
  interval?: number;
  start_date?: string;
  end_date?: string;
  max_runs?: number;
  invoice_prefix?: string;
  payment_terms?: string;
  notes?: string;
  internal_notes?: string;
  auto_send?: boolean;
  days_before_due?: number;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type GetRecurringScheduleResponse =
  ApiResponse<RecurringScheduleWithRelations>;

export type ListRecurringSchedulesResponse = ApiResponse<{
  schedules: RecurringScheduleWithRelations[];
  total: number;
  page: number;
  limit: number;
}>;

export type CreateRecurringScheduleResponse =
  ApiResponse<RecurringScheduleWithItems>;

export type UpdateRecurringScheduleResponse =
  ApiResponse<RecurringScheduleWithItems>;

export type GenerateInvoiceResponse = ApiResponse<{
  invoice: {
    id: string;
    invoice_number: string;
  };
  schedule: RecurringSchedule;
}>;

// ============================================================================
// API HELPER
// ============================================================================

const BASE_URL = '/standalone/recurring';

export const recurringApiHelper = {
  /**
   * Get all recurring schedules for a business
   */
  getAll: async (params: {
    business_id: string;
    page?: number;
    limit?: number;
    status?: RecurringScheduleStatus;
    customer_id?: string;
    frequency?: RecurrenceFrequency;
    search?: string;
  }): Promise<AxiosResponse<ListRecurringSchedulesResponse>> => {
    return apiClient.get(BASE_URL, { params });
  },

  /**
   * Get a single recurring schedule by ID
   */
  getById: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<GetRecurringScheduleResponse>> => {
    return apiClient.get(`${BASE_URL}/${scheduleId}`, {
      params: { business_id: businessId },
    });
  },

  /**
   * Create a new recurring schedule
   */
  create: async (
    data: CreateRecurringScheduleRequest
  ): Promise<AxiosResponse<CreateRecurringScheduleResponse>> => {
    return apiClient.post(BASE_URL, data);
  },

  /**
   * Update a recurring schedule
   */
  update: async (
    scheduleId: string,
    data: UpdateRecurringScheduleRequest
  ): Promise<AxiosResponse<UpdateRecurringScheduleResponse>> => {
    return apiClient.put(`${BASE_URL}/${scheduleId}`, data);
  },

  /**
   * Delete a recurring schedule (soft delete)
   */
  delete: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    return apiClient.delete(`${BASE_URL}/${scheduleId}`, {
      data: { business_id: businessId },
    });
  },

  /**
   * Pause a recurring schedule
   */
  pause: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<RecurringSchedule>>> => {
    return apiClient.post(`${BASE_URL}/${scheduleId}/pause`, {
      business_id: businessId,
    });
  },

  /**
   * Resume a paused recurring schedule
   */
  resume: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<RecurringSchedule>>> => {
    return apiClient.post(`${BASE_URL}/${scheduleId}/resume`, {
      business_id: businessId,
    });
  },

  /**
   * Cancel a recurring schedule
   */
  cancel: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<RecurringSchedule>>> => {
    return apiClient.post(`${BASE_URL}/${scheduleId}/cancel`, {
      business_id: businessId,
    });
  },

  /**
   * Manually generate invoice from schedule
   */
  generateInvoice: async (
    scheduleId: string,
    businessId: string
  ): Promise<AxiosResponse<GenerateInvoiceResponse>> => {
    return apiClient.post(`${BASE_URL}/${scheduleId}/generate`, {
      business_id: businessId,
    });
  },

  /**
   * Get invoices generated from a schedule
   */
  getGeneratedInvoices: async (
    scheduleId: string,
    businessId: string,
    params?: {
      page?: number;
      limit?: number;
    }
  ): Promise<
    AxiosResponse<ApiResponse<{ invoices: unknown[]; total: number }>>
  > => {
    return apiClient.get(`${BASE_URL}/${scheduleId}/invoices`, {
      params: { business_id: businessId, ...params },
    });
  },

  // ============================================================================
  // SCHEDULE ITEMS
  // ============================================================================

  /**
   * Add item to schedule
   */
  addItem: async (
    scheduleId: string,
    data: {
      business_id: string;
      product_id?: string;
      description: string;
      quantity: number;
      unit_price: number;
      tax_rate?: number;
      discount_percent?: number;
      sort_order?: number;
    }
  ): Promise<AxiosResponse<ApiResponse<RecurringScheduleItem>>> => {
    return apiClient.post(`${BASE_URL}/${scheduleId}/items`, data);
  },

  /**
   * Update schedule item
   */
  updateItem: async (
    scheduleId: string,
    itemId: string,
    data: {
      business_id: string;
      product_id?: string;
      description?: string;
      quantity?: number;
      unit_price?: number;
      tax_rate?: number;
      discount_percent?: number;
      sort_order?: number;
    }
  ): Promise<AxiosResponse<ApiResponse<RecurringScheduleItem>>> => {
    return apiClient.put(`${BASE_URL}/${scheduleId}/items/${itemId}`, data);
  },

  /**
   * Delete schedule item
   */
  deleteItem: async (
    scheduleId: string,
    itemId: string,
    businessId: string
  ): Promise<AxiosResponse<ApiResponse<null>>> => {
    return apiClient.delete(`${BASE_URL}/${scheduleId}/items/${itemId}`, {
      data: { business_id: businessId },
    });
  },
};

// ============================================================================
// DISPLAY HELPERS
// ============================================================================

export const FREQUENCY_LABELS: Record<RecurrenceFrequency, string> = {
  [RecurrenceFrequency.WEEKLY]: 'Wöchentlich',
  [RecurrenceFrequency.BIWEEKLY]: 'Alle 2 Wochen',
  [RecurrenceFrequency.MONTHLY]: 'Monatlich',
  [RecurrenceFrequency.QUARTERLY]: 'Vierteljährlich',
  [RecurrenceFrequency.SEMI_ANNUALLY]: 'Halbjährlich',
  [RecurrenceFrequency.ANNUALLY]: 'Jährlich',
  [RecurrenceFrequency.CUSTOM]: 'Benutzerdefiniert',
};

export const STATUS_LABELS: Record<RecurringScheduleStatus, string> = {
  [RecurringScheduleStatus.ACTIVE]: 'Aktiv',
  [RecurringScheduleStatus.PAUSED]: 'Pausiert',
  [RecurringScheduleStatus.CANCELLED]: 'Abgebrochen',
  [RecurringScheduleStatus.COMPLETED]: 'Abgeschlossen',
};

export const STATUS_COLORS: Record<
  RecurringScheduleStatus,
  'success' | 'warning' | 'secondary' | 'info'
> = {
  [RecurringScheduleStatus.ACTIVE]: 'success',
  [RecurringScheduleStatus.PAUSED]: 'warning',
  [RecurringScheduleStatus.CANCELLED]: 'secondary',
  [RecurringScheduleStatus.COMPLETED]: 'info',
};

export const getFrequencyLabel = (frequency: RecurrenceFrequency): string => {
  return FREQUENCY_LABELS[frequency] || frequency;
};

export const getStatusLabel = (status: RecurringScheduleStatus): string => {
  return STATUS_LABELS[status] || status;
};

export const getFrequencyWithInterval = (
  frequency: RecurrenceFrequency,
  interval: number
): string => {
  if (interval === 1) {
    return getFrequencyLabel(frequency);
  }

  switch (frequency) {
    case RecurrenceFrequency.WEEKLY:
      return `Alle ${interval} Wochen`;
    case RecurrenceFrequency.MONTHLY:
      return `Alle ${interval} Monate`;
    case RecurrenceFrequency.QUARTERLY:
      return `Alle ${interval * 3} Monate`;
    case RecurrenceFrequency.ANNUALLY:
      return `Alle ${interval} Jahre`;
    default:
      return `Alle ${interval} Perioden`;
  }
};

export const FREQUENCY_OPTIONS = [
  { value: RecurrenceFrequency.WEEKLY, label: FREQUENCY_LABELS.WEEKLY },
  { value: RecurrenceFrequency.BIWEEKLY, label: FREQUENCY_LABELS.BIWEEKLY },
  { value: RecurrenceFrequency.MONTHLY, label: FREQUENCY_LABELS.MONTHLY },
  { value: RecurrenceFrequency.QUARTERLY, label: FREQUENCY_LABELS.QUARTERLY },
  {
    value: RecurrenceFrequency.SEMI_ANNUALLY,
    label: FREQUENCY_LABELS.SEMI_ANNUALLY,
  },
  { value: RecurrenceFrequency.ANNUALLY, label: FREQUENCY_LABELS.ANNUALLY },
  { value: RecurrenceFrequency.CUSTOM, label: FREQUENCY_LABELS.CUSTOM },
];

export const STATUS_OPTIONS = [
  { value: RecurringScheduleStatus.ACTIVE, label: STATUS_LABELS.ACTIVE },
  { value: RecurringScheduleStatus.PAUSED, label: STATUS_LABELS.PAUSED },
  { value: RecurringScheduleStatus.CANCELLED, label: STATUS_LABELS.CANCELLED },
  { value: RecurringScheduleStatus.COMPLETED, label: STATUS_LABELS.COMPLETED },
];
