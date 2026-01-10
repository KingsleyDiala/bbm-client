import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import {
  TStudentExam,
  TExamStats,
  TStudentEligibility,
  CreateStudentExamBody,
  UpdateStudentExamBody,
  StudentExamApiResponse,
} from '@/types/student-exam';

/**
 * API helper for student exam endpoints
 */
export const studentExamsApiHelper = {
  /**
   * Get all exams for a student
   * GET /students/:studentId/exams
   */
  getAll: async (
    studentId: string,
    params?: any
  ): Promise<AxiosResponse<TStudentExam[]>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/exams`,
      params
    );
    const apiResponse = response.data as StudentExamApiResponse<TStudentExam[]>;
    return {
      ...response,
      data: apiResponse.data ?? [],
    } as AxiosResponse<TStudentExam[]>;
  },

  /**
   * Get a single exam
   * GET /students/:studentId/exams/:examId
   */
  getOne: async (
    studentId: string,
    examId: string
  ): Promise<AxiosResponse<TStudentExam>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/exams/${examId}`
    );
    const apiResponse = response.data as StudentExamApiResponse<TStudentExam>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TStudentExam>;
  },

  /**
   * Get exam statistics for a student
   * GET /students/:studentId/exam-stats
   */
  getStats: async (studentId: string): Promise<AxiosResponse<TExamStats>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/exam-stats`
    );
    const apiResponse = response.data as StudentExamApiResponse<TExamStats>;
    return { ...response, data: apiResponse.data } as AxiosResponse<TExamStats>;
  },

  /**
   * Create a new exam for a student
   * POST /students/:studentId/exams
   */
  create: async (
    studentId: string,
    data: CreateStudentExamBody
  ): Promise<AxiosResponse<TStudentExam>> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/exams`,
      data
    );
    const apiResponse = response.data as StudentExamApiResponse<TStudentExam>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TStudentExam>;
  },

  /**
   * Update an exam / record result
   * PATCH /students/:studentId/exams/:examId
   */
  update: async (
    studentId: string,
    examId: string,
    data: UpdateStudentExamBody
  ): Promise<AxiosResponse<TStudentExam>> => {
    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/exams/${examId}`,
      data
    );
    const apiResponse = response.data as StudentExamApiResponse<TStudentExam>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TStudentExam>;
  },

  /**
   * Delete an exam (soft delete)
   * DELETE /students/:studentId/exams/:examId
   */
  delete: async (
    studentId: string,
    examId: string
  ): Promise<AxiosResponse<void>> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/exams/${examId}`
    );
    return response;
  },

  /**
   * Check student eligibility for an exam
   * GET /students/:studentId/validate/:classId
   */
  validateEligibility: async (
    studentId: string,
    classId: string
  ): Promise<AxiosResponse<TStudentEligibility>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/validate/${classId}`
    );
    const apiResponse =
      response.data as StudentExamApiResponse<TStudentEligibility>;
    return {
      ...response,
      data: apiResponse.data,
    } as AxiosResponse<TStudentEligibility>;
  },
};
