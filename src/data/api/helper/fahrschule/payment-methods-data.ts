import { accountApi } from '@/utils/api-core';
import type { TStudent } from 'store/fs-manager/types';
import type { TBenefactor } from './benefactor';


export const paymentMethodApiHelper = {
  getAll: async (params?: any) => {
    const response = await accountApi.get(
      `/fahrschule/payment-methods`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await accountApi.get(
      `/fahrschule/payment-methods/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await accountApi.post(
      `/fahrschule/payment-methods`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await accountApi.patch(
      `/fahrschule/payment-methods/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/payment-methods`,
      payload
    );
    return response;
  },
};

export type TPaymentMethod = {
  id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: Date;
  deleted_at?: Date | null;
  students: TStudent[];
  payment_methods: TrainingPayment[];
  benefactors: TBenefactor[];
  archived_at?: Date | null;
};

type TrainingPayment = {
  /* Type for TrainingPayment model */
};
