import { vehicleApi, Vehicle } from '@/data/fahrschule/vehicle-data';
import { AxiosResponse } from 'axios';
import type { Vehicle as VehicleType } from '@/data/fahrschule/vehicle-data';

// functions fetches specific data from the server
export const fetchVehicles = (): Promise<AxiosResponse<Vehicle[]>> => {
  return vehicleApi.getAll();
};

export const fetchVehicle = (
  id: string
): Promise<AxiosResponse<Vehicle>> => {
  return vehicleApi.getOne(id);
};

export const createVehicle = (
  data: any
): Promise<AxiosResponse<Vehicle>> => {
  return vehicleApi.create(data);
};

export const updateVehicle = (
  data: Partial<VehicleType>
): Promise<AxiosResponse<Vehicle>> => {
  return vehicleApi.update(data);
};

export const deleteVehicle = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return vehicleApi.delete(id);
};
