import { ModifiedTInstructor } from '@/app/(dashboard)/fs-manager/instructors/create-edit/components/form-default-values';
import instructorApiHelper from '../helper/fahrschule/instructor';
import { AxiosResponse } from 'axios';
import type { TInstructor, TTrainingAppointment } from 'store/fs-manager/types';
import { TVehicle } from '../helper/fahrschule/vehicle';

enum Day {
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
  'Sonntag',
}
export interface IInstructorAvailableDays {
  from_time: string;
  till_time: string;
  is_available: boolean;
  day: Day;
}

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TInstructor[]>> => {
  return instructorApiHelper.getAll();
};

const fetch = (
  id?: string
): Promise<AxiosResponse<TInstructor | TInstructor[]>> => {
  return id ? instructorApiHelper.getOne(id) : instructorApiHelper.getAll();
};

const create = (
  data: Partial<ModifiedTInstructor>
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.create(data);
};

const update = (
  id: string,
  data: Partial<
    Omit<TInstructor, 'availability'> & {
      vehicles: string[];
      classes: string[];
      availability: {
        id: string;
        from_time: string;
        till_time: string;
        is_available: boolean;
      }[];
    }
  >
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.update(id, data);
};

const deleteInstructor = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.delete(id);
};

// Check vehicle availability
const getAvailableVehicles = (
  instructorId: string,
  params: Record<string, any>
): Promise<AxiosResponse<TVehicle[]>> => {
  return instructorApiHelper.checkVehicleAvailability(instructorId, params);
};

// Get available times
const getAvailableTimes = (
  instructorId: string,
  params: Record<string, any>
): Promise<AxiosResponse<string[]>> => {
  return instructorApiHelper.getAvailableTimes(instructorId, params);
};

// Get available days
const getAvailableDays = (
  instructorId: string,
  params?: Record<string, any>
): Promise<AxiosResponse<IInstructorAvailableDays[]>> => {
  return instructorApiHelper.getAvailableDays(instructorId, params);
};

// Get appointments
const getAppointments = (
  instructorId: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TTrainingAppointment[]>> => {
  return instructorApiHelper.getAppointments(instructorId, params);
};

// Assign students to instructor
const assignStudents = (
  instructorId: string,
  studentIds: string[]
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.assignStudents(instructorId, {
    student_ids: studentIds,
  });
};

// Unassign student from instructor
const unassignStudent = (
  instructorId: string,
  studentId: string
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.unassignStudent(instructorId, studentId);
};

// Assign vehicles to instructor
const assignVehicles = (
  instructorId: string,
  vehicleIds: string[]
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.assignVehicles(instructorId, {
    vehicle_ids: vehicleIds,
  });
};

// Unassign vehicle from instructor
const unassignVehicle = (
  instructorId: string,
  vehicleId: string
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.unassignVehicle(instructorId, vehicleId);
};

// Object of functions to communicate with the server
const instructorApi = {
  getAll,
  fetch,
  create,
  update,
  deleteInstructor,
  getAvailableVehicles,
  getAvailableTimes,
  getAvailableDays,
  getAppointments,
  assignStudents,
  unassignStudent,
  assignVehicles,
  unassignVehicle,
};

export default instructorApi;
