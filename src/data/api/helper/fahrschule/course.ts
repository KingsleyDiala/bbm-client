import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { ClassModel } from './class';

const api = new ApiCore();

export const trainingCourse = {
  getAll: async (
    params?: any
  ): Promise<AxiosResponse<TrainingCourseModel[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TrainingCourseModel>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TrainingCourseModel>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      data
    );
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TrainingCourseModel>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${data.id}`,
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

export type TrainingCourseModel = {
  id: string;
  name: string;
  description?: string;
  start_date: Date; // Assuming the date is stored as a string, adjust if it's stored differently
  end_date: Date; // Assuming the date is stored as a string, adjust if it's stored differently
  max_participants: string;
  overbooking: boolean;
  bookable_online: boolean;
  created_at: string; // Assuming the date is stored as a string, adjust if it's stored differently
  deleted_at?: string | null; // Assuming the date is stored as a string, adjust if it's stored differently
  classes: ClassModel[];
  archived_at?: string | null; // Assuming the date is stored as a string, adjust if it's stored differently
};
