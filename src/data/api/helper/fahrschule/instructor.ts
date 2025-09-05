import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TInstructor } from 'store/fs-manager/types';


const InstructorApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await accountApi.get(
      `/fahrschule/instructors`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TInstructor>> => {
    const response = await accountApi.get(
      `/fahrschule/instructors/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TInstructor>> => {
    const response = await accountApi.post(
      `/fahrschule/instructors`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<TInstructor>> => {
    const response = await accountApi.patch(
      `/fahrschule/instructors/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string[] | string): Promise<AxiosResponse> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(
      `/fahrschule/instructors`,
      payload
    );
    return response;
  },
  // Check vehicle availability
  checkVehicleAvailability: (id: string, params: Record<string, any>) => {
    return accountApi.get(
      `/fahrschule/instructors/vehicles/availability/${id}`,
      params
    );
  },

  // Get available times
  getAvailableTimes: (id: string, params: Record<string, any>) => {
    return accountApi.get(
      `/fahrschule/instructors/availability/times/${id}`,
      params
    );
  },

  // Get available days
  getAvailableDays: (id: string, params?: Record<string, any>) => {
    return accountApi.get(
      `/fahrschule/instructors/availability/days/${id}`,
      params
    );
  },

  // Get appointments
  getAppointments: (id: string, params?: Record<string, any>) => {
    return accountApi.get(
      `/fahrschule/instructors/appointments/${id}`,
      params
    );
  },
};

export default InstructorApiHelper;
