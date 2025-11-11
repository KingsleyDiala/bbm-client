import { accountApi } from '@/utils/api-core';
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


export const classesData = {
  getAll: async (params?: any): Promise<AxiosResponse<TClass[]>> => {
    const response = await accountApi.get(
      `/fahrschule/classes`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TClass>> => {
    const response = await accountApi.get(
      `/fahrschule/students/class/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TClass>> => {
    const response = await accountApi.post(
      `/fahrschule/classes`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TClass>> => {
    const response = await accountApi.patch(
      `/fahrschule/classes/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/classes`,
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
