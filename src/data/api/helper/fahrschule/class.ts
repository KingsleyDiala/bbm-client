import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TPriceListItem } from 'store/fs-manager/finsuite/price-list-store';
import {
  TInstructor,
  TStudent,
  TTrainingAppointment,
} from 'store/fs-manager/types';
import { TTrainingCourse } from './course';
import { TVehicle } from './vehicle';
import { TTrainingHour } from './finSuite/training-hours';

const api = new ApiCore();

export const classesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TClass[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/class/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TClass>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/classes`,
      payload
    );
    return response;
  },
};

export type TClass = {
  id: string;
  name: string;
  description?: string | null;
  created_at: Date;
  deleted_at?: Date | null;
  archived_at?: Date | null;
  category: string;
  is_active: boolean;
  price_list_item: TPriceListItem[];
  instructors: TInstructor[];
  students: TStudent[];
  courses: TTrainingCourse[];
  vehicles: TVehicle[];
  appointments: TTrainingAppointment[];
  training_details: TTrainingHour[];
};
