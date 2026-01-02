import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import {
  TLicenseApplication,
  CreateLicenseApplicationBody,
  UpdateLicenseApplicationBody,
  LicenseApplicationApiResponse,
  ExpiredApplication,
  ReapplyEligibility,
  ExamEligibilityResponse,
} from '@/types/license-application';

/**
 * API helper for license application endpoints
 * Base URL: /api/v1/fahrschule/students/:studentId/license-applications
 */
export const licenseApplicationsApiHelper = {
  /**
   * Get all license applications for a student
   * GET /students/:studentId/license-applications
   */
  getAll: async (
    studentId: string
  ): Promise<AxiosResponse<TLicenseApplication[]>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/license-applications`
    );
    const apiResponse = response.data as LicenseApplicationApiResponse<
      TLicenseApplication[]
    >;
    return {
      ...response,
      data: apiResponse.data ?? [],
    } as AxiosResponse<TLicenseApplication[]>;
  },

  /**
   * Get a single license application
   * GET /students/:studentId/license-applications/:id
   */
  getOne: async (
    studentId: string,
    applicationId: string
  ): Promise<AxiosResponse<TLicenseApplication>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/license-applications/${applicationId}`
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<TLicenseApplication>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TLicenseApplication>;
  },

  /**
   * Create a new license application for a student
   * POST /students/:studentId/license-applications
   */
  create: async (
    studentId: string,
    data: CreateLicenseApplicationBody
  ): Promise<AxiosResponse<TLicenseApplication>> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/license-applications`,
      data
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<TLicenseApplication>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TLicenseApplication>;
  },

  /**
   * Update a license application
   * PATCH /students/:studentId/license-applications/:id
   */
  update: async (
    studentId: string,
    applicationId: string,
    data: UpdateLicenseApplicationBody
  ): Promise<AxiosResponse<TLicenseApplication>> => {
    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/license-applications/${applicationId}`,
      data
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<TLicenseApplication>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TLicenseApplication>;
  },

  /**
   * Delete a license application (soft delete)
   * DELETE /students/:studentId/license-applications/:id
   */
  delete: async (
    studentId: string,
    applicationId: string
  ): Promise<AxiosResponse<void>> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/license-applications/${applicationId}`
    );
    return response;
  },

  /**
   * Get all expired applications for a student
   * GET /students/:studentId/expired-applications
   */
  getExpiredApplications: async (
    studentId: string
  ): Promise<AxiosResponse<ExpiredApplication[]>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/expired-applications`
    );
    const apiResponse = response.data as LicenseApplicationApiResponse<
      ExpiredApplication[]
    >;
    return {
      ...response,
      data: apiResponse.data ?? [],
    } as AxiosResponse<ExpiredApplication[]>;
  },

  /**
   * Check reapply eligibility for a class
   * GET /students/:studentId/reapply-eligibility/:classId
   */
  getReapplyEligibility: async (
    studentId: string,
    classId: string
  ): Promise<AxiosResponse<ReapplyEligibility>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/reapply-eligibility/${classId}`
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<ReapplyEligibility>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<ReapplyEligibility>;
  },

  /**
   * Reapply for a class with expired application
   * POST /students/:studentId/reapply/:classId
   */
  reapplyForClass: async (
    studentId: string,
    classId: string,
    notes?: string | null
  ): Promise<AxiosResponse<TLicenseApplication>> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/reapply/${classId}`,
      { notes }
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<TLicenseApplication>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TLicenseApplication>;
  },

  /**
   * Check exam eligibility for a class
   * GET /students/:studentId/exam-eligibility/:classId
   */
  getExamEligibility: async (
    studentId: string,
    classId: string,
    examType: 'THEORY' | 'PRACTICAL'
  ): Promise<AxiosResponse<ExamEligibilityResponse>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/exam-eligibility/${classId}`,
      { params: { examType } }
    );
    const apiResponse =
      response.data as LicenseApplicationApiResponse<ExamEligibilityResponse>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<ExamEligibilityResponse>;
  },
};
