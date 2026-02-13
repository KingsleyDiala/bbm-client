import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { ApiResponse, TChapter, TTrainingCourse } from './course';

export const lesson = {
  getAll: async (
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TLesson[]>>> => {
    const response = await accountApi.get(`/fahrschule/lessons`, params);
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
    const response = await accountApi.get(`/fahrschule/lessons/${id}`, params);
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
    const response = await accountApi.post(`/fahrschule/lessons`, data);
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
    const response = await accountApi.patch(`/fahrschule/lessons/${id}`, data);
    return response;
  },
  delete: async (
    ids: string | string[]
  ): Promise<AxiosResponse<ApiResponse<any>>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(`/fahrschule/lessons`, {
      data: payload,
    });
    return response;
  },
};

export interface TLesson {
  id: string;
  training_course_id: string;
  description?: string | null;
  start: string;
  end: string;
  prev_start?: string;
  prev_end?: string;
  instructor_id: string;
  chapters: TChapter[];
  status: LessonStatus;
  instructor: TInstructor;
  training_course: TTrainingCourse;
  attendances: TLessonAttendance[];
  students: TStudent[];
  created_at: string;
  deleted_at?: string | null;
  archived_at?: string | null;
  updated_at: string;
}

export interface TAttendanceSignature {
  id: string;
  filename: string;
  mime_type: string;
  url?: string;
}

export interface TLessonAttendance {
  id: string;
  lesson_id: string;
  student_id: string;
  status: AttendanceStatus;
  signature_id?: string | null;
  signature?: TAttendanceSignature | null;
  signed_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  progress_counted?: boolean;
  lesson: TLesson;
  student: TStudent;
}

export enum LessonStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  MISSED = 'MISSED',
  CANCELLED = 'CANCELLED',
  RESCHEDULED = 'RESCHEDULED',
  ARCHIVED = 'ARCHIVED',
}

export enum AttendanceStatus {
  PRESENT = 'PRESENT', // Present - attended the lesson
  ABSENT = 'ABSENT', // Absent - did not attend
  EXCUSED = 'EXCUSED', // Excused - absent with valid reason
  PENDING = 'PENDING', // Pending - not yet recorded
}

export interface BulkSignResult {
  signed: TLessonAttendance[];
  skipped: { studentId: string; reason: string }[];
  totalSigned: number;
  totalSkipped: number;
}

// Attendance API helpers
export const attendance = {
  /**
   * Get all attendances for a lesson
   * GET /lessons/:lessonId/attendances
   */
  getByLesson: async (
    lessonId: string
  ): Promise<AxiosResponse<ApiResponse<TLessonAttendance[]>>> => {
    const response = await accountApi.get(
      `/fahrschule/lessons/${lessonId}/attendances`
    );
    return response;
  },

  /**
   * Get a single attendance record
   * GET /attendances/:attendanceId
   */
  getOne: async (
    attendanceId: string
  ): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
    const response = await accountApi.get(
      `/fahrschule/attendances/${attendanceId}`
    );
    return response;
  },

  /**
   * Update attendance status (with optional signature)
   * PATCH /attendances/:attendanceId
   * Uses multipart/form-data if signature file is provided
   */
  update: async (
    attendanceId: string,
    data: {
      status?: AttendanceStatus;
      signature?: File | string;
    }
  ): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
    // If signature is a File, use FormData for multipart upload
    if (data.signature && data.signature instanceof File) {
      const formData = new FormData();
      if (data.status) {
        formData.append('status', data.status);
      }
      formData.append('signature', data.signature);
      const response = await accountApi.patch(
        `/fahrschule/attendances/${attendanceId}`,
        formData
      );
      return response;
    }

    // Regular JSON request
    const response = await accountApi.patch(
      `/fahrschule/attendances/${attendanceId}`,
      data
    );
    return response;
  },

  /**
   * Sign an attendance record
   * POST /attendances/:attendanceId/sign
   */
  sign: async (
    attendanceId: string,
    signature: File | string
  ): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
    if (signature instanceof File) {
      const formData = new FormData();
      formData.append('signature', signature);
      const response = await accountApi.post(
        `/fahrschule/attendances/${attendanceId}/sign`,
        formData
      );
      return response;
    }

    const response = await accountApi.post(
      `/fahrschule/attendances/${attendanceId}/sign`,
      { signature }
    );
    return response;
  },

  /**
   * Bulk update attendances for a lesson
   * PATCH /lessons/:lessonId/attendances/bulk
   */
  bulkUpdate: async (
    lessonId: string,
    updates: Array<{
      studentId: string;
      status: AttendanceStatus;
    }>
  ): Promise<AxiosResponse<ApiResponse<TLessonAttendance[]>>> => {
    const response = await accountApi.patch(
      `/fahrschule/lessons/${lessonId}/attendances/bulk`,
      { updates }
    );
    return response;
  },

  /**
   * Bulk sign attendances for a lesson
   * POST /lessons/:lessonId/attendances/bulk-sign
   * Uses multipart/form-data for signature file
   */
  bulkSign: async (
    lessonId: string,
    studentIds: string[],
    signatureFile: File
  ): Promise<AxiosResponse<ApiResponse<BulkSignResult>>> => {
    const formData = new FormData();
    formData.append('studentIds', JSON.stringify(studentIds));
    formData.append('signature', signatureFile);
    const response = await accountApi.post(
      `/fahrschule/lessons/${lessonId}/attendances/bulk-sign`,
      formData
    );
    return response;
  },
};
