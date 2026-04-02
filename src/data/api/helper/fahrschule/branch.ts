import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

export const branchesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TBranch[]>> => {
    const response = await accountApi.get(`/fahrschule/branches`, params);
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.get(`/fahrschule/branches/${id}`, params);
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.post(`/fahrschule/branches`, data);
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TBranch>> => {
    const response = await accountApi.patch(`/fahrschule/branches/${id}`, data);
    return response;
  },
  delete: async (id: string) => {
    const response = await accountApi.delete(`/fahrschule/branches/${id}`);
    return response;
  },
  getDependencies: async (id: string): Promise<AxiosResponse<{ data: TBranchDependencies }>> => {
    return accountApi.get(`/fahrschule/branches/${id}/dependencies`);
  },
};

export type TBranchDependencies = {
  branch_id: string;
  branch_name: string;
  students: number;
  instructors: number;
  vehicles: number;
  theory_courses: number;
  kompaktkurse: number;
  training_courses: number;
  contacts: number;
  total: number;
  safe_to_delete: boolean;
};

export type TBranchOpeningSlot = {
  open: string;
  close: string;
};

export type TBranchOpeningDay = {
  day: number; // 0=Mon, 1=Tue, ... 6=Sun
  is_open: boolean;
  slots: TBranchOpeningSlot[];
  by_appointment?: boolean;
};

export type TBranch = {
  id: string;
  name: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  phone?: string;
  email?: string;
  owner_name?: string;
  latitude?: number | null;
  longitude?: number | null;
  is_main?: boolean;
  opening_hours_weekday?: string;
  opening_hours_saturday?: string;
  opening_hours_sunday?: string;
  opening_hours?: TBranchOpeningDay[] | null;
  is_active: boolean;
  created_at: Date;
  archive_at?: Date | null;
};
