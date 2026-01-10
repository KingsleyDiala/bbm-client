import {
  TComplianceDocument,
  TComplianceDocumentCreatePayload,
  TComplianceDocumentUpdatePayload,
  TComplianceDocumentResponse,
  TValidationResult,
} from '@/types/compliance-documents';
import { complianceDocumentsData } from '@/data/api/helper/fahrschule/compliance-documents';
import { AxiosResponse } from 'axios';

/**
 * Compliance Documents API wrapper
 * Functions for fetching and mutating student compliance documents
 */

const getAll = (
  studentId: string
): Promise<
  AxiosResponse<TComplianceDocumentResponse<TComplianceDocument[]>>
> => {
  return complianceDocumentsData.getAll(studentId);
};

const getOne = (
  studentId: string,
  id: string
): Promise<AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>> => {
  return complianceDocumentsData.getOne(studentId, id);
};

const create = (
  studentId: string,
  data: TComplianceDocumentCreatePayload
): Promise<AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>> => {
  return complianceDocumentsData.create(studentId, data);
};

const update = (
  studentId: string,
  id: string,
  data: TComplianceDocumentUpdatePayload
): Promise<AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>> => {
  return complianceDocumentsData.update(studentId, id, data);
};

const deleteDocument = (
  studentId: string,
  id: string
): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
  return complianceDocumentsData.delete(studentId, id);
};

const validateForClass = (
  studentId: string,
  classId: string
): Promise<AxiosResponse<TComplianceDocumentResponse<TValidationResult>>> => {
  return complianceDocumentsData.validateForClass(studentId, classId);
};

const complianceDocumentsApi = {
  getAll,
  getOne,
  create,
  update,
  deleteDocument,
  validateForClass,
};

export default complianceDocumentsApi;
