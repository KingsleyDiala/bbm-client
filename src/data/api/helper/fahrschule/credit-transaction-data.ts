import { ApiCore } from '@/utils/api-core';
import type { TStudent, TTrainingAppointment } from 'store/fs-manager/types';
import { TBenefactor } from './benefactor';
import { InvoiceStatus, PaymentType } from '../invoice';

const api = new ApiCore();

export const creditTransactionApiHelper = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/credit-transactions`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/credit-transactions/${id}`,
      params
    );
    return response;
  },
  create: async (data: CreateCreditTransactionType) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/credit-transactions`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/credit-transactions/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/credit-transactions`,
      payload
    );
    return response;
  },
};

export enum CreditTransactionType {
  TOP_UP = 'TOP_UP',
  DEDUCTION = 'DEDUCTION',
  ADJUSTMENT = 'ADJUSTMENT',
}

export type CreateCreditTransactionType = {
  date: string;
  payment_method_id: string;
  student_id?: string;
  benefactor_id?: string;
  amount: number;
  email_invoice: boolean;
  description: string;
  type: CreditTransactionType;
};

export type TCreditTransaction = {
  id: string;
  student_id: string;
  amount: string;
  type: CreditTransactionType;
  date: string;
  description?: string;
  created_at: string;
  deleted_at?: string;
  archived_at?: string;
  appointment_id?: string;
  payment_method_id?: string;
  invoice_id?: string;
  student?: TStudent;
  benefactor_id?: string;
  benefactor?: TBenefactor;
  appointment?: TTrainingAppointment;
  payment_method?: TPaymentMethod;
  invoice?: TTrainingInvoice;
};

export type TPaymentMethod = {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  deleted_at?: Date;
  archived_at?: Date;
};

export type TTrainingInvoice = {
  id: string;
  issue_date: Date;
  due_date: Date;
  student_id?: string | null;
  created_at: Date;
  deleted_at?: Date | null;
  status: InvoiceStatus;
  payment_type: PaymentType;
  note?: string | null;
  archived_at?: Date | null;
  invoice_number: number;
  updated_at?: Date | null;
  benefactor_id?: string | null;
  credit_transactions: TCreditTransaction[];
  benefactor?: TBenefactor | null;
  student?: TStudent | null;
  file_id?: string | null;
  file?: File | null;
};
