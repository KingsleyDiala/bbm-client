import { ApiResponse } from '@/data/api/helper/fahrschule/course';
import {
  attendance,
  TLessonAttendance,
  AttendanceStatus,
  BulkSignResult,
} from '@/data/api/helper/fahrschule/lesson';
import { AxiosResponse } from 'axios';

/**
 * Get all attendances for a lesson
 */
const getByLesson = (
  lessonId: string
): Promise<AxiosResponse<ApiResponse<TLessonAttendance[]>>> => {
  return attendance.getByLesson(lessonId);
};

/**
 * Get a single attendance record
 */
const getOne = (
  attendanceId: string
): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
  return attendance.getOne(attendanceId);
};

/**
 * Update attendance status (with optional signature)
 */
const update = (
  attendanceId: string,
  data: {
    status?: AttendanceStatus;
    signature?: File | string;
  }
): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
  return attendance.update(attendanceId, data);
};

/**
 * Sign an attendance record
 */
const sign = (
  attendanceId: string,
  signature: File | string
): Promise<AxiosResponse<ApiResponse<TLessonAttendance>>> => {
  return attendance.sign(attendanceId, signature);
};

/**
 * Bulk update attendances for a lesson
 */
const bulkUpdate = (
  lessonId: string,
  updates: Array<{
    studentId: string;
    status: AttendanceStatus;
  }>
): Promise<AxiosResponse<ApiResponse<TLessonAttendance[]>>> => {
  return attendance.bulkUpdate(lessonId, updates);
};

/**
 * Bulk sign attendances for a lesson
 */
const bulkSign = (
  lessonId: string,
  studentIds: string[],
  signatureFile: File
): Promise<AxiosResponse<ApiResponse<BulkSignResult>>> => {
  return attendance.bulkSign(lessonId, studentIds, signatureFile);
};

const attendanceApi = {
  getByLesson,
  getOne,
  update,
  sign,
  bulkUpdate,
  bulkSign,
};

export default attendanceApi;
