import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
// Enum types matching backend
export type InvoiceStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'OVERDUE';
export type PaymentType = 'CASH' | 'CARD' | 'BANK_TRANSFER';

// Types matching backend Zod schemas
export type CreateInvoiceDto = {
  issue_date: string; // ISO string
  due_date: string; // ISO string
  student_id?: string | null;
  benefactor_id?: string | null;
  status: InvoiceStatus;
  payment_type: PaymentType;
  note?: string | null;
};

export type UpdateInvoiceDto = Partial<CreateInvoiceDto> & {
  id: string;
  archived_at?: string | null;
  deleted_at?: string | null;
  updated_at?: string;
  invoice_number?: number;
};

const api = new ApiCore();
const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/invoices`;

export const invoiceApi = {
  getAll: async (params?: any): Promise<AxiosResponse<any[]>> => {
    return api.get(API_BASE, params);
  },

  getOne: async (id: string, params?: any): Promise<AxiosResponse<any>> => {
    return api.get(`${API_BASE}/${id}`, params);
  },

  getPdf: async (id: string): Promise<AxiosResponse<ArrayBuffer>> => {
    return api.getFile(`${API_BASE}/${id}/pdf`, undefined);
  },

  create: async (data: CreateInvoiceDto): Promise<AxiosResponse<any>> => {
    return api.create(API_BASE, data);
  },

  update: async (
    id: string,
    data: UpdateInvoiceDto
  ): Promise<AxiosResponse<any>> => {
    return api.update(`${API_BASE}/${id}`, data);
  },

  delete: async (
    ids: string | string[]
  ): Promise<AxiosResponse<{ success: boolean }>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    return api.delete(API_BASE, payload);
  },

  exists: async (id: string): Promise<AxiosResponse<{ exists: boolean }>> => {
    return api.get(`${API_BASE}/${id}/exists`, {});
  },
};
