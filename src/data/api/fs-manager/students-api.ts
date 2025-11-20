import studentApiHelper, {
  StudentCreateInput,
} from '../helper/fahrschule/students-data';
import { AxiosResponse } from 'axios';
import type { TInstructor, TStudent } from 'store/fs-manager/types';
import type { TStudentDocument } from '@/types/document-templates';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TStudent[]>> => {
  return studentApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.getOne(id);
};

const create = (data: StudentCreateInput): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.create(data);
};

const update = (
  id: string,
  data: Partial<StudentCreateInput>
): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.update(id, data);
};

const deleteStudent = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return studentApiHelper.delete(id);
};

const getInstructors = (
  id: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TInstructor[]>> => {
  return studentApiHelper.getStudentInstructors(id, params);
};

const getDocuments = (
  studentId: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TStudentDocument[]>> => {
  return studentApiHelper.getStudentDocuments(studentId, params);
};

const generateDocument = (
  studentId: string,
  documentType: string
): Promise<AxiosResponse<any>> => {
  return studentApiHelper.generateDocument(studentId, documentType);
};

const autoGenerateAllDocuments = (
  studentId: string,
  documentTypes?: string[]
): Promise<AxiosResponse<any>> => {
  return studentApiHelper.autoGenerateAllDocuments(studentId, documentTypes);
};

const signDocument = (
  studentId: string,
  documentId: string,
  signatureFile: File,
  signatureType: 'student' | 'instructor' | 'guardian'
): Promise<AxiosResponse<TStudentDocument>> => {
  return studentApiHelper.signDocument(
    studentId,
    documentId,
    signatureFile,
    signatureType
  );
};

// Object of functions to communicate with the server
const studentApi = {
  getAll,
  getOne,
  create,
  update,
  deleteStudent,
  getInstructors,
  getDocuments,
  generateDocument,
  autoGenerateAllDocuments,
  signDocument,
};

export default studentApi;
