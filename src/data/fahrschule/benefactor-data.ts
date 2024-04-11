import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { Branch } from './branches-data';
import type { Student } from './students-data';
import type { StudentPaymentMethodType as StudentPaymentMethod } from 'store/fs-manager/stammdaten/types';

const api = new ApiCore();

export const benefactorApi = {
  getAll: async (params?: any): Promise<AxiosResponse<Benefactor[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/benefactor/${id}`,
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
  update: async (data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactors/benefactor`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/benefactor/delete`,
      { id: id }
    );
    return response;
  },
};

export type Benefactor = {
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
  branch?: Branch | null;
  branch_id: string;
  balance: number;
  payment_method: StudentPaymentMethod;
  payment_method_id: string;
  created_at: Date;
  deleted_at?: Date | null;
  students: Student[];
  archived_at?: Date | null;
}
