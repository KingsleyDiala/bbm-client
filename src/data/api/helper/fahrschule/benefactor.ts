import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TBranch } from './branch';
import type { TStudent } from 'store/fs-manager/types';
import type { StudentPaymentMethodType as StudentPaymentMethod } from 'store/fs-manager/stammdaten/types';
import { TCreditTransaction } from './credit-transaction-data';

const api = new ApiCore();

export const benefactorApi = {
  getAll: async (params?: any): Promise<AxiosResponse<TBenefactor[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors`,
      data
    );
    return response;
  },
  update: async (data: any, id: string) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors`,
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
  branch?: TBranch | null;
  branch_id: string;
  balance: number;
  to_pay: number;
  total: number;
  credit_transactions: TCreditTransaction[];
  payment_method: StudentPaymentMethod;
  payment_method_id: string;
  created_at: Date;
  deleted_at?: Date | null;
  status: string;
  students: TStudent[];
  archived_at?: Date | null;
};
