import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import type { TInstructor, TStudent } from 'store/fs-manager/types';
import type {
  TStudentDocument,
  SignatureType,
  DocumentSignatureStatusResponse,
} from '@/types/document-templates';
import apiClient from '@/lib/api-client';

const studentApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TStudent[]>> => {
    const response = await accountApi.get('/fahrschule/students', params);
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TStudent>> => {
    const response = await accountApi.get(`/fahrschule/students/${id}`, params);
    return response;
  },
  create: async (
    data: StudentCreateInput
  ): Promise<AxiosResponse<TStudent>> => {
    const response = await accountApi.post('/fahrschule/students', data);
    return response;
  },
  update: async (
    id: string,
    data: Partial<StudentCreateInput>
  ): Promise<AxiosResponse<TStudent>> => {
    const response = await accountApi.patch(`/fahrschule/students/${id}`, data);
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete('/fahrschule/students', payload);
    return response;
  },
  getStudentInstructors: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TInstructor[]>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${id}/instructors`,
      params
    );
    return response;
  },
  getStudentDocuments: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TStudentDocument[]>> => {
    const response = await accountApi.get(
      `/fahrschule/students/${id}/documents`,
      params
    );
    return response;
  },
  generateDocument: async (
    studentId: string,
    documentType: string,
    variablesData?: Record<string, any>
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.post(
      `/documents/generate/${documentType}/${studentId}`,
      {
        document_types: [documentType],
        ...(variablesData && { variables_data: variablesData }),
      }
    );
    return response;
  },
  autoGenerateAllDocuments: async (
    studentId: string,
    documentTypes?: string[]
  ): Promise<AxiosResponse<any>> => {
    const payload =
      documentTypes && documentTypes.length > 0
        ? { document_types: documentTypes }
        : {};
    const response = await accountApi.post(
      `/documents/auto-generate/${studentId}`,
      payload
    );
    return response;
  },
  regenerateDocuments: async (
    studentId: string,
    templateIds: string[]
  ): Promise<AxiosResponse<any>> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/documents/generate`,
      {
        templateIds,
        forceRegenerate: true,
        skipExisting: false,
      }
    );
    return response;
  },
  signDocument: async (
    studentId: string,
    documentId: string,
    signatureFile: File,
    signatureType: SignatureType,
    options?: {
      signerName?: string;
      confirmedIdentity?: boolean;
    }
  ): Promise<AxiosResponse<TStudentDocument>> => {
    const formData = new FormData();
    formData.append('signature', signatureFile);
    formData.append('signatureType', signatureType);

    // Add optional parameters
    if (options?.signerName) {
      formData.append('signerName', options.signerName);
    }
    if (options?.confirmedIdentity !== undefined) {
      formData.append('confirmedIdentity', String(options.confirmedIdentity));
    }

    const response = await apiClient.post(
      `/fahrschule/students/${studentId}/documents/${documentId}/sign`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response;
  },
  getSignatureStatus: async (
    studentId: string,
    documentId: string
  ): Promise<
    AxiosResponse<{ success: boolean; data: DocumentSignatureStatusResponse }>
  > => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/documents/${documentId}/signature-status`
    );
    return response;
  },
  validateEmail: async (
    email: string
  ): Promise<
    AxiosResponse<{
      success: boolean;
      available: boolean;
      valid: boolean;
      message: string;
      details?: {
        format_valid: boolean;
        mx_found?: boolean;
        smtp_valid?: boolean;
        is_disposable?: boolean;
        deliverability?: 'DELIVERABLE' | 'UNDELIVERABLE' | 'RISKY' | 'UNKNOWN';
        quality_score?: number;
      };
    }>
  > => {
    const response = await accountApi.get(
      `/fahrschule/students/validate-email`,
      { email }
    );
    return response;
  },
  validateEligibility: async (data: {
    birthday: string;
    class_ids: string[];
    existing_licenses?: { class_id: string; issue_date: string }[];
  }): Promise<
    AxiosResponse<{
      eligible: boolean;
      classes: {
        class_id: string;
        class_name: string;
        eligible: boolean;
        minimumAge: number;
        currentAge: number;
        bf17Eligible: boolean;
        creditReductions: {
          trainingType: string;
          originalHours: number;
          creditedHours: number;
          fromClass: string;
        }[];
      }[];
      errors: string[];
      warnings: string[];
    }>
  > => {
    const response = await accountApi.post(
      `/fahrschule/students/validate-eligibility`,
      data
    );
    return response;
  },
  createStudent: async (
    data: StudentCreateInput
  ): Promise<AxiosResponse<TStudent>> => {
    const response = await accountApi.post('/fahrschule/students', data);
    return response;
  },
  generateDocumentSignSession: async (params: {
    student_id: string;
    document_ids?: string[];
  }): Promise<
    AxiosResponse<{ data: { token: string; expires_at: string } }>
  > => {
    const response = await apiClient.post('/document-sign-sessions', params);
    return response;
  },
};

export default studentApiHelper;

export type StudentCreateInput = {
  first_name: string;
  last_name: string;
  middle_name?: string;
  gender: string;
  birthday: string;
  email: string;
  telephone: string;
  address: string;
  city: string;
  postcode: string;
  registered_at?: string | null;
  salutation?: string;
  issue_type?: string;
  languages?: string[];
  citizenship?: string;
  visual_aid?: boolean;
  deleted_at?: string | null;
  application_date?: string | null;
  archived_at?: string | null;
  extra_personal_info?: string | null;
  extra_training_info?: string | null;
  place_of_birth?: string;
  return_number?: string | null;
  test_center?: string;
  title?: string | null;
  balance?: number | string | null;
  paid?: number | string | null;
  credit_limit?: number | null;
  country?: string;
  expiration_date?: string | null;
  total?: number | string | null;
  registration_date?: string | null;
  status?: string | null;
  invoices?: string[];
  orders?: string[];
  branch_id?: string;
  image_id?: string;
  price_list_id?: string;
  tickets?: string[];
  appointments?: string[];
  payments?: string[];
  trainings_progress?: string[];
  benefactors?: string[];
  classes?: string[];
  driving_instructors?: string[];
  payment_methods?: string[];
  tests?: string[];
  courses?: string[];
  tuvs?: string[];
  existing_licenses?: {
    class_id: string;
    issue_date: string;
    license_number?: string;
    issuing_authority?: string;
    is_bf17?: boolean;
  }[];
};
