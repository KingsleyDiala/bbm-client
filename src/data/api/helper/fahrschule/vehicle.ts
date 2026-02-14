import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import { TInstructor } from 'store/fs-manager/types';

export const vehicleApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TVehicle[]>> => {
    const response = await accountApi.get(`/fahrschule/vehicles`, params);
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TVehicle>> => {
    const response = await accountApi.get(`/fahrschule/vehicles/${id}`, params);
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TVehicle>> => {
    const response = await accountApi.post(`/fahrschule/vehicles`, data);
    return response;
  },
  update: async (data: any): Promise<AxiosResponse<TVehicle>> => {
    const { id, ...updateData } = data;
    const response = await accountApi.patch(
      `/fahrschule/vehicles/${id}`,
      { id, ...updateData }
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { id: ids } : { id: [ids] };
    const response = await accountApi.post(
      `/fahrschule/vehicles/delete`,
      payload
    );
    return response;
  },
  checkAvailability: async (
    id: string,
    params: Record<string, any>
  ): Promise<AxiosResponse<{ isAvailable: boolean }>> => {
    const response = await accountApi.get(
      `/fahrschule/vehicles/availability/${id}`,
      params
    );
    return response;
  },

  // Get appointments
  getAppointments: (id: string, params?: Record<string, any>) => {
    return accountApi.get(`/fahrschule/vehicles/${id}/appointments`, params);
  },

  /**
   * Get form dependencies (instructors, classes) for vehicle create/edit forms.
   * This endpoint requires only vehicle management permissions (CREATE_VEHICLES or UPDATE_VEHICLES),
   * not instructor/class read permissions. Returns minimal data for dropdown selection.
   */
  getFormDependencies: async (): Promise<
    AxiosResponse<VehicleFormDependencies>
  > => {
    const response = await accountApi.get(
      `/fahrschule/vehicles/form-dependencies`
    );
    return response;
  },
};

/**
 * Minimal instructor/class data for dropdown selection in vehicle forms
 */
export type VehicleFormDependencies = {
  instructors: Array<{ id: string; name: string }>;
  classes: Array<{ id: string; name: string; category?: string }>;
};

export type TVehicle = {
  id: string;
  name: string;
  license_plate: string;
  chassis_no: string;
  transmission: string;
  current_millage: string;
  status: string;
  // Essential fields
  brand?: string;
  model?: string;
  vehicle_type?: string;
  year?: string;
  color?: string;
  vin?: string;
  // Optional fields
  fuel_type?: string;
  seats?: number;
  registration_date?: string;
  next_inspection_date?: string;
  // Additional fields
  purchase_date?: string;
  purchase_price?: string;
  insurance_expiry?: string;
  maintenance_notes?: string;
  image_id?: string;
  // Relations
  driving_instructors: TInstructor[];
  appointments: TrainingAppointment[];
  classes: TClass[];
  // Timestamps
  created_at: Date;
  updated_at?: Date;
  deleted_at?: Date;
  archived_at?: Date;
};

type TrainingAppointment = {};
