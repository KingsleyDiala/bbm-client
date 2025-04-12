import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TBranch } from './branch';

const api = new ApiCore();

export const trainingCourse = {
  getAll: async (params?: any): Promise<AxiosResponse<TTrainingCourse[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${id}`,
      data
    );
    return response;
  },
  delete: async (id: string | string[]): Promise<AxiosResponse<any>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/delete`,
      { id: id }
    );
    return response;
  },
};

export type TTrainingCourse = {
  id: string;
  name: string;
  description?: string;
  start_date: Date;
  branch?: TBranch;
  branch_id: string;
  end_date: Date;
  max_participants: number;
  overbooking: boolean;
  instructor?: TInstructor;
  instructor_id: string;
  status: string;
  bookable_online: boolean;
  created_at: string;
  deleted_at?: string | null;
  classes: TClass[];
  archived_at?: string | null;
  students: TStudent[];
};
