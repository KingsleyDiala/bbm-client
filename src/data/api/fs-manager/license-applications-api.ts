import { licenseApplicationsApiHelper } from '@/data/api/helper/fahrschule/license-applications';
import {
  TLicenseApplication,
  CreateLicenseApplicationBody,
  UpdateLicenseApplicationBody,
} from '@/types/license-application';
import { AxiosResponse } from 'axios';

/**
 * Get all license applications for a student
 */
const getAll = (
  studentId: string
): Promise<AxiosResponse<TLicenseApplication[]>> => {
  return licenseApplicationsApiHelper.getAll(studentId);
};

/**
 * Get a single license application
 */
const getOne = (
  studentId: string,
  applicationId: string
): Promise<AxiosResponse<TLicenseApplication>> => {
  return licenseApplicationsApiHelper.getOne(studentId, applicationId);
};

/**
 * Create a new license application for a student
 */
const create = (
  studentId: string,
  data: CreateLicenseApplicationBody
): Promise<AxiosResponse<TLicenseApplication>> => {
  return licenseApplicationsApiHelper.create(studentId, data);
};

/**
 * Update a license application
 */
const update = (
  studentId: string,
  applicationId: string,
  data: UpdateLicenseApplicationBody
): Promise<AxiosResponse<TLicenseApplication>> => {
  return licenseApplicationsApiHelper.update(studentId, applicationId, data);
};

/**
 * Delete a license application (soft delete)
 */
const deleteApplication = (
  studentId: string,
  applicationId: string
): Promise<AxiosResponse<void>> => {
  return licenseApplicationsApiHelper.delete(studentId, applicationId);
};

/**
 * License applications API wrapper
 */
const licenseApplicationsApi = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteApplication,
};

export default licenseApplicationsApi;
