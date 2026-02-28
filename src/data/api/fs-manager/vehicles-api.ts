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

// License Plate Check
const checkLicensePlate = (plate: string, excludeId?: string) => {
  return vehicleApiHelper.checkLicensePlate(plate, excludeId);
};

// Bulk Update
const bulkUpdate = (ids: string[], updates: { status?: string }) => {
  return vehicleApiHelper.bulkUpdate(ids, updates);
};

// Bulk Assign Classes
const bulkAssignClasses = (
  ids: string[],
  classIds: string[],
  mode: 'add' | 'replace'
) => {
  return vehicleApiHelper.bulkAssignClasses(ids, classIds, mode);
};

// Bulk Assign Instructors
const bulkAssignInstructors = (
  ids: string[],
  instructorIds: string[],
  mode: 'add' | 'replace'
) => {
  return vehicleApiHelper.bulkAssignInstructors(ids, instructorIds, mode);
};

// Availability Exceptions
const getAvailabilityExceptions = (vehicleId: string) => {
  return vehicleApiHelper.getAvailabilityExceptions(vehicleId);
};

const createAvailabilityException = (
  vehicleId: string,
  data: { start: string; end: string; reason: string }
) => {
  return vehicleApiHelper.createAvailabilityException(vehicleId, data);
};

const deleteAvailabilityException = (
  vehicleId: string,
  exceptionId: string
) => {
  return vehicleApiHelper.deleteAvailabilityException(vehicleId, exceptionId);
};

// Maintenance Logs
const getMaintenanceLogs = (vehicleId: string) => {
  return vehicleApiHelper.getMaintenanceLogs(vehicleId);
};

const createMaintenanceLog = (
  vehicleId: string,
  data: Record<string, any>
) => {
  return vehicleApiHelper.createMaintenanceLog(vehicleId, data);
};

const updateMaintenanceLog = (
  vehicleId: string,
  logId: string,
  data: Record<string, any>
) => {
  return vehicleApiHelper.updateMaintenanceLog(vehicleId, logId, data);
};

const deleteMaintenanceLog = (vehicleId: string, logId: string) => {
  return vehicleApiHelper.deleteMaintenanceLog(vehicleId, logId);
};

// Issue Reports
const getIssueReports = (vehicleId: string) => {
  return vehicleApiHelper.getIssueReports(vehicleId);
};

const createIssueReport = (
  vehicleId: string,
  data: Record<string, any>
) => {
  return vehicleApiHelper.createIssueReport(vehicleId, data);
};

const resolveIssueReport = (
  vehicleId: string,
  issueId: string,
  data: { resolution_notes?: string }
) => {
  return vehicleApiHelper.resolveIssueReport(vehicleId, issueId, data);
};

const deleteIssueReport = (vehicleId: string, issueId: string) => {
  return vehicleApiHelper.deleteIssueReport(vehicleId, issueId);
};

// Object of functions to communicate with the server
const vehicleApi = {
  getAll,
  getOne,
  create,
  update,
  deleteVehicle,
  checkAvailability,
  checkLicensePlate,
  bulkUpdate,
  bulkAssignClasses,
  bulkAssignInstructors,
  getAppointments,
  getFormDependencies,
  // Availability Exceptions
  getAvailabilityExceptions,
  createAvailabilityException,
  deleteAvailabilityException,
  // Maintenance Logs
  getMaintenanceLogs,
  createMaintenanceLog,
  updateMaintenanceLog,
  deleteMaintenanceLog,
  // Issue Reports
  getIssueReports,
  createIssueReport,
  resolveIssueReport,
  deleteIssueReport,
};

export default vehicleApi;
