import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import type { TBranch } from './branch';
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

  // Availability Exceptions
  getAvailabilityExceptions: (vehicleId: string) => {
    return accountApi.get(
      `/fahrschule/vehicles/${vehicleId}/availability-exceptions`
    );
  },
  createAvailabilityException: (
    vehicleId: string,
    data: { start: string; end: string; reason: string }
  ) => {
    return accountApi.post(
      `/fahrschule/vehicles/${vehicleId}/availability-exceptions`,
      data
    );
  },
  deleteAvailabilityException: (vehicleId: string, exceptionId: string) => {
    return accountApi.delete(
      `/fahrschule/vehicles/${vehicleId}/availability-exceptions/${exceptionId}`
    );
  },

  // Maintenance Logs
  getMaintenanceLogs: (vehicleId: string) => {
    return accountApi.get(
      `/fahrschule/vehicles/${vehicleId}/maintenance`
    );
  },
  createMaintenanceLog: (vehicleId: string, data: Record<string, any>) => {
    return accountApi.post(
      `/fahrschule/vehicles/${vehicleId}/maintenance`,
      data
    );
  },
  updateMaintenanceLog: (
    vehicleId: string,
    logId: string,
    data: Record<string, any>
  ) => {
    return accountApi.patch(
      `/fahrschule/vehicles/${vehicleId}/maintenance/${logId}`,
      data
    );
  },
  deleteMaintenanceLog: (vehicleId: string, logId: string) => {
    return accountApi.delete(
      `/fahrschule/vehicles/${vehicleId}/maintenance/${logId}`
    );
  },

  // Issue Reports
  getIssueReports: (vehicleId: string) => {
    return accountApi.get(
      `/fahrschule/vehicles/${vehicleId}/issues`
    );
  },
  createIssueReport: (vehicleId: string, data: Record<string, any>) => {
    return accountApi.post(
      `/fahrschule/vehicles/${vehicleId}/issues`,
      data
    );
  },
  resolveIssueReport: (
    vehicleId: string,
    issueId: string,
    data: { resolution_notes?: string }
  ) => {
    return accountApi.post(
      `/fahrschule/vehicles/${vehicleId}/issues/${issueId}/resolve`,
      data
    );
  },
  deleteIssueReport: (vehicleId: string, issueId: string) => {
    return accountApi.delete(
      `/fahrschule/vehicles/${vehicleId}/issues/${issueId}`
    );
  },

  // Bulk update vehicles
  bulkUpdate: async (
    ids: string[],
    updates: { status?: string }
  ): Promise<
    AxiosResponse<{
      updated: number;
      failed: string[];
      errors: string[];
      message: string;
    }>
  > => {
    return accountApi.patch(`/fahrschule/vehicles/bulk`, { ids, updates });
  },

  // Bulk assign classes to vehicles
  bulkAssignClasses: async (
    ids: string[],
    classIds: string[],
    mode: 'add' | 'replace'
  ): Promise<
    AxiosResponse<{
      updated: number;
      failed: string[];
      errors: string[];
      message: string;
    }>
  > => {
    return accountApi.patch(`/fahrschule/vehicles/bulk/classes`, {
      ids,
      class_ids: classIds,
      mode,
    });
  },

  // Bulk assign instructors to vehicles
  bulkAssignInstructors: async (
    ids: string[],
    instructorIds: string[],
    mode: 'add' | 'replace'
  ): Promise<
    AxiosResponse<{
      updated: number;
      failed: string[];
      errors: string[];
      message: string;
    }>
  > => {
    return accountApi.patch(`/fahrschule/vehicles/bulk/instructors`, {
      ids,
      instructor_ids: instructorIds,
      mode,
    });
  },

  // License plate duplicate check
  checkLicensePlate: async (
    plate: string,
    excludeId?: string
  ): Promise<AxiosResponse<{ exists: boolean; available: boolean }>> => {
    const params: Record<string, string> = { plate };
    if (excludeId) params.excludeId = excludeId;
    return accountApi.get(`/fahrschule/vehicles/check-plate`, params);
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
  branches: Array<{ id: string; name: string }>;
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
  branches?: TBranch[];
  // Timestamps
  created_at: Date;
  updated_at?: Date;
  deleted_at?: Date;
  archived_at?: Date;
};

type TrainingAppointment = {};

export type TVehicleAvailabilityException = {
  id: string;
  vehicle_id: string;
  start: string;
  end: string;
  reason: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  creator?: {
    id: string;
    email: string;
    entity_type: string;
    entity_id: string;
  };
};

export type TVehicleMaintenanceLog = {
  id: string;
  vehicle_id: string;
  type: string;
  description: string;
  date: string;
  cost?: string;
  mileage_at_service?: string;
  next_due_date?: string;
  next_due_mileage?: string;
  performed_by?: string;
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  creator?: {
    id: string;
    email: string;
    entity_type: string;
    entity_id: string;
  };
};

export type TVehicleIssueReport = {
  id: string;
  vehicle_id: string;
  reporter_id: string;
  category: string;
  description: string;
  severity: string;
  status: string;
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  reporter?: {
    id: string;
    email: string;
    entity_type: string;
    entity_id: string;
  };
  resolver?: {
    id: string;
    email: string;
    entity_type: string;
    entity_id: string;
  };
};
