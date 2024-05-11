import { ApiCore } from '@/utils/api-core';
import type { Student } from 'store/fs-manager/types';
import type { Benefactor } from './benefactor';

const api = new ApiCore();

export const paymentMethodsData = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods/method/${id}`,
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
  update: async (data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods/method`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/payment-methods/delete`,
      { id: id }
    );
    return response;
  },
};

export type PaymentMethodModel = {
  id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at: Date;
  deleted_at?: Date | null;
  students: Student[];
  payment_methods: TrainingPayment[];
  benefactors: Benefactor[];
  archived_at?: Date | null;
};

type TrainingPayment = {
  /* Type for TrainingPayment model */
};
