import { ApiCore } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TInstructor } from 'store/fs-manager/types';

const api = new ApiCore();

const InstructorApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<TInstructor>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string[] | string): Promise<AxiosResponse> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors`,
      payload
    );
    return response;
  },
  // Check vehicle availability
  checkVehicleAvailability: (id: string, params: Record<string, any>) => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/vehicles/availability/${id}`,
      params
    );
  },

  // Get available times
  getAvailableTimes: (id: string, params: Record<string, any>) => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/availability/times/${id}`,
      params
    );
  },

  // Get available days
  getAvailableDays: (id: string, params?: Record<string, any>) => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/availability/days/${id}`,
      params
    );
  },

  // Get appointments
  getAppointments: (id: string, params?: Record<string, any>) => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors/appointments/${id}`,
      params
    );
  },
};

export default InstructorApiHelper;
