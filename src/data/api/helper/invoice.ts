import { accountApi, httpClient } from '@/utils/api-core';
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

const API_BASE = `/fahrschule/invoices`;

export const invoiceApi = {
  getAll: async (params?: any): Promise<AxiosResponse<any[]>> => {
    return accountApi.get(API_BASE, params);
  },

  getOne: async (id: string, params?: any): Promise<AxiosResponse<any>> => {
    return accountApi.get(`${API_BASE}/${id}`, params);
  },

  getPdf: async (id: string): Promise<AxiosResponse<Blob>> => {
    return httpClient.downloadFile(`${API_BASE}/${id}/pdf`);
  },

  create: async (data: CreateInvoiceDto): Promise<AxiosResponse<any>> => {
    return accountApi.post(API_BASE, data);
  },

  update: async (
    id: string,
    data: UpdateInvoiceDto
  ): Promise<AxiosResponse<any>> => {
    return accountApi.put(`${API_BASE}/${id}`, data);
  },

  delete: async (
    ids: string | string[]
  ): Promise<AxiosResponse<{ success: boolean }>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    return accountApi.delete(API_BASE, payload);
  },

  exists: async (id: string): Promise<AxiosResponse<{ exists: boolean }>> => {
    return accountApi.get(`${API_BASE}/${id}/exists`, {});
  },
};
