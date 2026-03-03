import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TBranch } from './branch';
import type { TStudent } from 'store/fs-manager/types';
import type { StudentPaymentMethodType as StudentPaymentMethod } from 'store/fs-manager/master-data/types';
import { TCreditTransaction } from './credit-transaction-data';

export const benefactorApi = {
  getAll: async (params?: any): Promise<AxiosResponse<TBenefactor[]>> => {
    const response = await accountApi.get(`/fahrschule/benefactors`, params);
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await accountApi.get(
      `/fahrschule/benefactors/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await accountApi.post(`/fahrschule/benefactors`, data);
    return response;
  },
  update: async (data: any, id: string) => {
    const response = await accountApi.patch(
      `/fahrschule/benefactors/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/benefactors`,
      payload
    );
    return response;
  },
};

export type TBenefactor = {
  id: string;
  name: string;
  address: string;
  additional_address?: string | null;
  city: string;
  postcode: string;
  telephone: string;
  telephone_office?: string | null;
  email: string;
  info?: string | null;
  branches: TBranch[];
  balance: number;
  to_pay: number;
  paid: number;
  total?: number;
  credit_transactions: TCreditTransaction[];
  payment_methods: StudentPaymentMethod[];
  created_at: Date;
  deleted_at?: Date | null;
  status: string;
  students: TStudent[];
  archived_at?: Date | null;
  credit_limit?: number | null;
  company_registration?: string | null;
  contact_person?: string | null;
  vat_number?: string | null;
  send_monthly_statements?: boolean;
  statement_email?: string | null;
  last_transaction_at?: Date | null;
};
