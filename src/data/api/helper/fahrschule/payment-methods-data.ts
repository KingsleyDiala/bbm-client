import { ApiCore } from '@/utils/api-core';
import type { TStudent } from 'store/fs-manager/types';
import type { TBenefactor } from './benefactor';

const api = new ApiCore();

export const paymentMethodApiHelper = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods`,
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
