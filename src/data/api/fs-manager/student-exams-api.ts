import { studentExamsApiHelper } from '@/data/api/helper/fahrschule/student-exams';
import {
  TStudentExam,
  TExamStats,
  TStudentEligibility,
  CreateStudentExamBody,
  UpdateStudentExamBody,
} from '@/types/student-exam';
import { AxiosResponse } from 'axios';

/**
 * Get all exams for a student
 */
const getAll = (studentId: string): Promise<AxiosResponse<TStudentExam[]>> => {
  return studentExamsApiHelper.getAll(studentId);
};

/**
 * Get a single exam
 */
const getOne = (
  studentId: string,
  examId: string
): Promise<AxiosResponse<TStudentExam>> => {
  return studentExamsApiHelper.getOne(studentId, examId);
};

/**
 * Get exam statistics for a student
 */
const getStats = (studentId: string): Promise<AxiosResponse<TExamStats>> => {
  return studentExamsApiHelper.getStats(studentId);
};

/**
 * Create a new exam for a student
 */
const create = (
  studentId: string,
  data: CreateStudentExamBody
): Promise<AxiosResponse<TStudentExam>> => {
  return studentExamsApiHelper.create(studentId, data);
};

/**
 * Update an exam / record result
 */
const update = (
  studentId: string,
  examId: string,
  data: UpdateStudentExamBody
): Promise<AxiosResponse<TStudentExam>> => {
  return studentExamsApiHelper.update(studentId, examId, data);
};

/**
 * Delete an exam (soft delete)
 */
const deleteExam = (
  studentId: string,
  examId: string
): Promise<AxiosResponse<void>> => {
  return studentExamsApiHelper.delete(studentId, examId);
};

/**
 * Check student eligibility for an exam
 */
const validateEligibility = (
  studentId: string,
  classId: string
): Promise<AxiosResponse<TStudentEligibility>> => {
  return studentExamsApiHelper.validateEligibility(studentId, classId);
};

/**
 * Student exams API wrapper
 */
const studentExamsApi = {
  getAll,
  getOne,
  getStats,
  create,
  update,
  delete: deleteExam,
  validateEligibility,
};

export default studentExamsApi;
