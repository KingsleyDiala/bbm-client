import {
  vehicleApiHelper,
  TVehicle,
  VehicleFormDependencies,
} from '@/data/api/helper/fahrschule/vehicle';
import { AxiosResponse } from 'axios';
import type { TVehicle as VehicleType } from '@/data/api/helper/fahrschule/vehicle';
import { TTrainingAppointment } from 'store/fs-manager/types';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TVehicle[]>> => {
  return vehicleApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TVehicle>> => {
  return vehicleApiHelper.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TVehicle>> => {
  return vehicleApiHelper.create(data);
};

const update = (
  data: Partial<Omit<VehicleType, 'classes' | 'driving_instructors'>> & {
    classes?: string[];
    driving_instructors?: string[];
  }
): Promise<AxiosResponse<TVehicle>> => {
  return vehicleApiHelper.update(data);
};

const deleteVehicle = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return vehicleApiHelper.delete(id);
};

const checkAvailability = (id: string, params: Record<string, any>) => {
  return vehicleApiHelper.checkAvailability(id, params);
};

// Get appointments
const getAppointments = (
  vehicleId: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TTrainingAppointment[]>> => {
  return vehicleApiHelper.getAppointments(vehicleId, params);
};

/**
 * Get form dependencies (instructors, classes) for vehicle create/edit forms.
 * This endpoint requires only vehicle management permissions (CREATE_VEHICLES or UPDATE_VEHICLES),
 * not instructor/class read permissions.
 */
const getFormDependencies = (): Promise<
  AxiosResponse<VehicleFormDependencies>
> => {
  return vehicleApiHelper.getFormDependencies();
};

// Object of functions to communicate with the server
const vehicleApi = {
  getAll,
  getOne,
  create,
  update,
  deleteVehicle,
  checkAvailability,
  getAppointments,
  getFormDependencies,
};

export default vehicleApi;
