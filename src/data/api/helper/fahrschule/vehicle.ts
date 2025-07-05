import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import { TInstructor } from 'store/fs-manager/types';

const api = new ApiCore();

export const vehicleApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TVehicle[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TVehicle>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/vehicle/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TVehicle>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles`,
      data
    );
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TVehicle>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles/vehicle`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles/delete`,
      payload
    );
    return response;
  },
  checkAvailability: async (
    id: string,
    params: Record<string, any>
  ): Promise<AxiosResponse<{ isAvailable: boolean }>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles/availability/${id}`,
      params
    );
    return response;
  },

  // Get appointments
  getAppointments: (id: string, params?: Record<string, any>) => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/vehicles/${id}/appointments`,
      params
    );
  },
};

export type TVehicle = {
  id: string;
  name: string;
  license_plate: string;
  chassis_no: string;
  transmission: string;
  driving_instructors: TInstructor[];
  appointments: TrainingAppointment[];
  classes: TClass[];
  status: string;
  created_at: Date;
  deleted_at?: Date;
  archived_at?: Date;
};

type TrainingAppointment = {};
