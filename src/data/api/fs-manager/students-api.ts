import studentApiHelper, {
  StudentCreateInput,
} from '../helper/fahrschule/students-data';
import { AxiosResponse } from 'axios';
import type { TInstructor, TStudent } from 'store/fs-manager/types';
import type {
  TStudentDocument,
  SignatureType,
  DocumentSignatureStatusResponse,
} from '@/types/document-templates';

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
  documentType: string,
  variablesData?: Record<string, any>
): Promise<AxiosResponse<any>> => {
  return studentApiHelper.generateDocument(
    studentId,
    documentType,
    variablesData
  );
};

const autoGenerateAllDocuments = (
  studentId: string,
  documentTypes?: string[]
): Promise<AxiosResponse<any>> => {
  return studentApiHelper.autoGenerateAllDocuments(studentId, documentTypes);
};

const regenerateDocuments = (
  studentId: string,
  templateIds: string[]
): Promise<AxiosResponse<any>> => {
  return studentApiHelper.regenerateDocuments(studentId, templateIds);
};

const signDocument = (
  studentId: string,
  documentId: string,
  signatureFile: File,
  signatureType: SignatureType,
  options?: {
    signerName?: string;
    confirmedIdentity?: boolean;
  }
): Promise<AxiosResponse<TStudentDocument>> => {
  return studentApiHelper.signDocument(
    studentId,
    documentId,
    signatureFile,
    signatureType,
    options
  );
};

const getSignatureStatus = (
  studentId: string,
  documentId: string
): Promise<
  AxiosResponse<{ success: boolean; data: DocumentSignatureStatusResponse }>
> => {
  return studentApiHelper.getSignatureStatus(studentId, documentId);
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
  regenerateDocuments,
  signDocument,
  getSignatureStatus,
};

export default studentApi;
