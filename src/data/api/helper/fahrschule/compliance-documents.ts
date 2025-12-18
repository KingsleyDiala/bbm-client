import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import {
  TComplianceDocument,
  TComplianceDocumentCreatePayload,
  TComplianceDocumentUpdatePayload,
  TComplianceDocumentResponse,
  TValidationResult,
} from '@/types/compliance-documents';

/**
 * Compliance Documents API data helper
 * Handles CRUD operations for student compliance documents
 */
export const complianceDocumentsData = {
  /**
   * Get all compliance documents for a student
   */
  getAll: async (
    studentId: string,
    params?: any
  ): Promise<
    AxiosResponse<TComplianceDocumentResponse<TComplianceDocument[]>>
  > => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/compliance-documents`,
      params
    );
    return response;
  },

  /**
   * Get a single compliance document by ID
   */
  getOne: async (
    studentId: string,
    id: string,
    params?: any
  ): Promise<
    AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>
  > => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/compliance-documents/${id}`,
      params
    );
    return response;
  },

  /**
   * Create a new compliance document for a student
   */
  create: async (
    studentId: string,
    data: TComplianceDocumentCreatePayload
  ): Promise<
    AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>
  > => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/compliance-documents`,
      data
    );
    return response;
  },

  /**
   * Update an existing compliance document
   */
  update: async (
    studentId: string,
    id: string,
    data: TComplianceDocumentUpdatePayload
  ): Promise<
    AxiosResponse<TComplianceDocumentResponse<TComplianceDocument>>
  > => {
    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/compliance-documents/${id}`,
      data
    );
    return response;
  },

  /**
   * Delete a compliance document by ID (soft delete)
   */
  delete: async (
    studentId: string,
    id: string
  ): Promise<AxiosResponse<{ success: boolean; message: string }>> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/compliance-documents/${id}`
    );
    return response;
  },

  /**
   * Validate student compliance documents for a specific class
   */
  validateForClass: async (
    studentId: string,
    classId: string,
    params?: any
  ): Promise<AxiosResponse<TComplianceDocumentResponse<TValidationResult>>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/validate/${classId}`,
      params
    );
    return response;
  },
};
