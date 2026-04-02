import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TInstructor } from 'store/fs-manager/types';

const InstructorApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await accountApi.get(`/fahrschule/instructors`, params);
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
    const response = await accountApi.post(`/fahrschule/instructors`, data);
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<TInstructor>> => {
    // If payload contains a File (new_image), send as FormData for multipart upload
    if (data.new_image instanceof File) {
      const formData = new FormData();
      formData.append('new_image', data.new_image);
      Object.entries(data).forEach(([key, value]) => {
        if (key === 'new_image') return;
        if (value === undefined || value === null) return;
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else if (typeof value === 'object') {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, String(value));
        }
      });
      const response = await accountApi.patch(
        `/fahrschule/instructors/${id}`,
        formData
      );
      return response;
    }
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
      { data: payload }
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
    return accountApi.get(`/fahrschule/instructors/appointments/${id}`, params);
  },

  // Assign students to instructor
  assignStudents: async (
    id: string,
    data: { student_ids: string[] }
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.post(
      `/fahrschule/instructors/${id}/assign-students`,
      data
    );
    return response;
  },

  // Unassign student from instructor
  unassignStudent: async (
    instructorId: string,
    studentId: string
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.delete(
      `/fahrschule/instructors/${instructorId}/unassign-student/${studentId}`
    );
    return response;
  },

  // Assign vehicles to instructor
  assignVehicles: async (
    id: string,
    data: { vehicle_ids: string[] }
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.post(
      `/fahrschule/instructors/${id}/assign-vehicles`,
      data
    );
    return response;
  },

  // Unassign vehicle from instructor
  unassignVehicle: async (
    instructorId: string,
    vehicleId: string
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.delete(
      `/fahrschule/instructors/${instructorId}/unassign-vehicle/${vehicleId}`
    );
    return response;
  },
};

export default InstructorApiHelper;
