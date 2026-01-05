import { TrainingTestType } from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import {
  DrivingAppointmentTypes,
  TrainingAppointmentStatus,
  TrainingTestAppointmentStatus,
  TTrainingAppointment,
} from 'store/fs-manager/types';

export type TrainingAppointmentApiBody = {
  type: DrivingAppointmentTypes | TrainingTestType; // Appointment type (e.g., DrivingAppointmentType enum)
  status?: TrainingTestAppointmentStatus; // Status of the appointment, defaulting to "ausstehend" ("pending")
  price?: number; // Optional: Price in decimal format
  test_info?: string; // Optional: Related test info ID (if any)
  instructor?: string; // Optional: Instructor ID
  vehicle?: string; // Optional: Vehicle ID
  student: string; // Required: Student ID
  notes?: string; // Optional: Notes about the appointment
  start: string;
  units?: number;
  end?: string;
  payments?: string[];
  email_invoice: boolean;
};

export type CreateDriveAppointment = {
  product_id: string; // Appointment type (e.g., DrivingAppointmentType enum)
  start: string; // Date format
  price?: number; // Optional: Price in decimal format
  instructor: string; // Optional: Instructor ID
  vehicle: string; // Optional: Vehicle ID
  student: string; // Required: Student ID
  notes?: string; // Optional: Notes about the appointment
  payments?: string[];
  class?: string;
  units?: number;
  email_invoice: boolean;
  end: string;
  status?: TrainingAppointmentStatus;
  signature?: string | File;
  vehicle_mileage?: string;
  instructor_notes?: string;
};

const api = ApiCore;

export const trainingAppointmentsApi = {
  // Fetch all training appointments with optional query parameters
  fetch: (
    id?: number,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TTrainingAppointment | TTrainingAppointment[]>> =>
    id
      ? api.get(
          `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments${id}`,
          params
        )
      : api.get(
          `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments`,
          params
        ),

  // Create a new training appointment
  create: (
    data: TrainingAppointmentApiBody
  ): Promise<AxiosResponse<TTrainingAppointment>> =>
    api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments/tests`,
      data
    ),

  // Create a new training appointment
  createNewDriveAppointment: (
    data: CreateDriveAppointment
  ): Promise<AxiosResponse<TTrainingAppointment>> =>
    api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments/practical`,
      data
    ),

  // Create a new training appointment
  updateDriveAppointment: (
    id: string,
    data: Partial<CreateDriveAppointment>
  ): Promise<AxiosResponse<TTrainingAppointment>> => {
    // Check if signature is a File, if so, use FormData
    if (data.signature && data.signature instanceof File) {
      const formData = new FormData();

      // Append all fields to FormData
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (value instanceof File) {
            formData.append(key, value);
          } else {
            formData.append(key, String(value));
          }
        }
      });

      return api.post(
        `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments/practical/${id}`,
        formData
      );
    }

    // If no file, send as regular JSON
    return api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments/practical/${id}`,
      data
    );
  },

  // Update an existing training appointment
  update: (
    id: string,
    data: Partial<TrainingAppointmentApiBody>
  ): Promise<AxiosResponse<TTrainingAppointment>> =>
    api.patch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments/${id}`,
      data
    ),

  // Delete one or more training appointments by IDs
  delete: (ids: string | string[]): Promise<AxiosResponse<void>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    return api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/appointments`,
      { data: payload }
    );
  },

  // Create an admin-initiated appointment request
  createAdminAppointmentRequest: (data: {
    student_id: string;
    instructor_id: string;
    class_id: string;
    product_id?: string;
    lesson_type?: string;
    requested_start: string;
    requested_end: string;
    price: number;
    vehicle_id?: string;
    notes?: string;
    requires_instructor_approval: boolean;
    requires_student_approval: boolean;
    expires_in_hours?: number;
  }): Promise<AxiosResponse<any>> =>
    api.post(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/booking-requests/admin`,
      data
    ),

  // Get pending booking requests for calendar display
  getPendingBookingRequests: (params: {
    instructor_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<AxiosResponse<PendingBookingRequest[]>> =>
    api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/booking-requests`,
      {
        ...params,
        status: 'PENDING',
        initiated_by: 'ALL', // Get all types (STUDENT, ADMIN, INSTRUCTOR_OFFER) for calendar
      }
    ),
};

// Type for pending booking request (for calendar display)
export interface PendingBookingRequest {
  id: string;
  student_id: string;
  instructor_id: string;
  vehicle_id?: string;
  requested_start: string;
  requested_end: string;
  status: 'PENDING';
  initiated_by: 'STUDENT' | 'ADMIN' | 'INSTRUCTOR'; // INSTRUCTOR = instructor-initiated offers
  lesson_type?: string;
  price: number;
  expires_at?: string;
  student?: {
    id: string;
    first_name: string;
    last_name: string;
    image?: { url: string };
  };
  product?: {
    id: string;
    name: string;
    category: string;
  };
}
