import { accountApi } from '@/utils/api-core';
import apiClient from '@/lib/api-client';

// Types matching backend response schemas

export type TrainingProgressStatus =
  | 'PREREQUISITE_PENDING'
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'READY_FOR_EXAM'
  | 'EXAM_SCHEDULED'
  | 'COMPLETED'
  | 'ARCHIVED';

// Training progress as returned by backend
export type TrainingProgress = {
  id: string;
  class_id: string;
  type: string; // e.g., "THEORY", "PRACTICAL", "SPECIAL_HIGHWAY"
  mandatory_hours: number;
  completed_hours: number;
  status?: TrainingProgressStatus;
};

// Class with training progress as returned by GET endpoint
export type StudentClassWithProgress = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  is_active: boolean;
  training_progress: TrainingProgress[];
};

// Existing license class info
export type ExistingLicenseClass = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
};

// Verifier info for existing license
export type ExistingLicenseVerifier = {
  id: string;
  email: string;
};

// License verification status enum
export type LicenseVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

// File info for proof document
export type LicenseProofFile = {
  id: string;
  original_name: string;
  type: string;
  size: number;
};

// Existing license as returned by backend
export type ExistingLicense = {
  id: string;
  student_id: string;
  class_id: string;
  license_number: string | null;
  issue_date: string;
  expiry_date: string | null;
  issuing_authority: string | null;
  is_bf17: boolean;
  restrictions: string | null;
  status: LicenseVerificationStatus;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  file_id: string | null;
  file: LicenseProofFile | null;
  class: ExistingLicenseClass;
  verifier?: ExistingLicenseVerifier | null;
};

// Create existing license payload
export type CreateExistingLicensePayload = {
  class_id: string;
  issue_date: string;
  license_number?: string;
  expiry_date?: string | null;
  issuing_authority?: string;
  is_bf17?: boolean;
  restrictions?: string | null;
  proof_file?: File;
};

// Update existing license payload
export type UpdateExistingLicensePayload = {
  license_number?: string;
  issue_date?: string;
  expiry_date?: string | null;
  issuing_authority?: string;
  is_bf17?: boolean;
  restrictions?: string | null;
  status?: LicenseVerificationStatus;
  rejection_reason?: string | null;
  proof_file?: File;
};

// GET existing licenses response
export type GetExistingLicensesResponse = {
  success: boolean;
  data: ExistingLicense[];
};

// ============ Validation Types ============

// Age validation result
export type AgeValidation = {
  isValid: boolean;
  studentAge: number;
  minAgeToStart: number;
  minAgeForExam: number;
  canStartTraining: boolean;
  canTakeExam: boolean;
  message: string;
};

// Prerequisite class info
export type PrerequisiteClassInfo = {
  classId: string;
  className: string;
};

// Prerequisite validation result
export type PrerequisiteValidation = {
  isValid: boolean;
  satisfiedPrerequisites: PrerequisiteClassInfo[];
  missingPrerequisites: PrerequisiteClassInfo[];
  pendingPrerequisites: PrerequisiteClassInfo[];
  rejectedPrerequisites: PrerequisiteClassInfo[];
  message: string;
};

// Compliance document status
export type ComplianceDocumentStatus = {
  type: string;
  required: boolean;
  status: 'verified' | 'pending' | 'missing' | 'expired';
};

// Compliance validation result
export type ComplianceValidation = {
  isValid: boolean;
  documents: ComplianceDocumentStatus[];
  missingDocuments: string[];
  expiredDocuments: string[];
  message: string;
};

// Credit calculation rule
export type CreditRule = {
  sourceClassName: string;
  creditType: string;
  creditValue: number;
  description: string;
};

// Credit calculation result
export type CreditCalculation = {
  trainingType: string;
  originalHours: number;
  creditApplied: number;
  finalHours: number;
  creditRule?: CreditRule;
};

// Full validation response for existing student
export type ValidateForClassData = {
  isValid: boolean;
  canStartTraining: boolean;
  canTakeExam: boolean;
  ageValidation: AgeValidation;
  prerequisiteValidation: PrerequisiteValidation;
  complianceValidation: ComplianceValidation;
  creditCalculations: CreditCalculation[];
  warnings: string[];
  errors: string[];
};

export type ValidateForClassResponse = {
  success: boolean;
  message: string;
  data: ValidateForClassData;
};

// Single license response (for create/update)
export type ExistingLicenseResponse = {
  success: boolean;
  message?: string;
  data: ExistingLicense;
};

// Delete license response
export type DeleteExistingLicenseResponse = {
  success: boolean;
  message?: string;
};

// GET /students/:id/classes response
export type GetStudentClassesResponse = {
  success: boolean;
  data: {
    studentId: string;
    studentName: string;
    classes: StudentClassWithProgress[];
    existing_licenses: ExistingLicense[];
  };
};

export type AssignClassesPayload = {
  classIds: string[];
  generateDocuments?: boolean;
  reason?: string;
};

export type RemoveClassPayload = {
  archiveDocuments?: boolean;
  reason?: string;
};

// POST /students/:id/classes response
export type ClassAssignmentResponse = {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    studentId: string;
    assignedClasses: string[];
    trainingProgressCreated: number;
    documentsGenerated: number;
    documentsFailed: number;
    warnings: string[];
  };
};

// DELETE /students/:id/classes/:classId response
export type ClassRemovalResponse = {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    studentId: string;
    removedClassId: string;
    trainingProgressArchived: number;
    documentsArchived: number;
    warnings: string[];
  };
};

// Error response
export type ClassApiErrorResponse = {
  success: false;
  message: string;
  error?: string;
};

const studentClassApi = {
  /**
   * Get all classes assigned to a student with training progress
   */
  getStudentClasses: async (
    studentId: string
  ): Promise<GetStudentClassesResponse> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/classes`
    );
    return response.data as GetStudentClassesResponse;
  },

  /**
   * Assign one or more classes to a student
   */
  assignClasses: async (
    studentId: string,
    payload: AssignClassesPayload
  ): Promise<ClassAssignmentResponse> => {
    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/classes`,
      payload
    );
    return response.data as ClassAssignmentResponse;
  },

  /**
   * Remove a specific class from a student
   */
  removeClass: async (
    studentId: string,
    classId: string,
    payload?: RemoveClassPayload
  ): Promise<ClassRemovalResponse> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/classes/${classId}`,
      { data: payload }
    );
    return response.data as ClassRemovalResponse;
  },

  // ============ Existing Licenses API ============

  /**
   * Get all existing licenses for a student
   */
  getExistingLicenses: async (
    studentId: string
  ): Promise<GetExistingLicensesResponse> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/existing-licenses`
    );
    return response.data as GetExistingLicensesResponse;
  },

  /**
   * Create a new existing license for a student (supports file upload)
   */
  createExistingLicense: async (
    studentId: string,
    payload: CreateExistingLicensePayload
  ): Promise<ExistingLicenseResponse> => {
    // Use FormData only when there's a file to upload
    if (payload.proof_file) {
      const formData = new FormData();
      formData.append('class_id', payload.class_id);
      formData.append('issue_date', payload.issue_date);
      if (payload.license_number)
        formData.append('license_number', payload.license_number);
      if (payload.expiry_date)
        formData.append('expiry_date', payload.expiry_date);
      if (payload.issuing_authority)
        formData.append('issuing_authority', payload.issuing_authority);
      if (payload.is_bf17 !== undefined)
        formData.append('is_bf17', String(payload.is_bf17));
      if (payload.restrictions)
        formData.append('restrictions', payload.restrictions);
      formData.append('proof_file', payload.proof_file);

      const response = await apiClient.post(
        `/fahrschule/students/${studentId}/existing-licenses`,
        formData
      );
      return response.data as ExistingLicenseResponse;
    }

    // Use JSON for requests without file
    const jsonPayload = {
      class_id: payload.class_id,
      issue_date: payload.issue_date,
      license_number: payload.license_number,
      expiry_date: payload.expiry_date,
      issuing_authority: payload.issuing_authority,
      is_bf17: payload.is_bf17,
      restrictions: payload.restrictions,
    };

    const response = await accountApi.post(
      `/fahrschule/students/${studentId}/existing-licenses`,
      jsonPayload
    );
    return response.data as ExistingLicenseResponse;
  },

  /**
   * Update an existing license (supports file upload)
   */
  updateExistingLicense: async (
    studentId: string,
    licenseId: string,
    payload: UpdateExistingLicensePayload
  ): Promise<ExistingLicenseResponse> => {
    // Use FormData only when there's a file to upload
    if (payload.proof_file) {
      const formData = new FormData();
      if (payload.license_number !== undefined)
        formData.append('license_number', payload.license_number);
      if (payload.issue_date) formData.append('issue_date', payload.issue_date);
      if (payload.expiry_date)
        formData.append('expiry_date', payload.expiry_date);
      if (payload.issuing_authority !== undefined)
        formData.append('issuing_authority', payload.issuing_authority);
      if (payload.is_bf17 !== undefined)
        formData.append('is_bf17', String(payload.is_bf17));
      if (payload.restrictions !== undefined)
        formData.append('restrictions', payload.restrictions || '');
      if (payload.status) formData.append('status', payload.status);
      if (payload.rejection_reason)
        formData.append('rejection_reason', payload.rejection_reason);
      formData.append('proof_file', payload.proof_file);

      const response = await apiClient.patch(
        `/fahrschule/students/${studentId}/existing-licenses/${licenseId}`,
        formData
      );
      return response.data as ExistingLicenseResponse;
    }

    // Use JSON for requests without file
    const jsonPayload: Record<string, any> = {};
    if (payload.license_number !== undefined)
      jsonPayload.license_number = payload.license_number;
    if (payload.issue_date) jsonPayload.issue_date = payload.issue_date;
    if (payload.expiry_date !== undefined)
      jsonPayload.expiry_date = payload.expiry_date;
    if (payload.issuing_authority !== undefined)
      jsonPayload.issuing_authority = payload.issuing_authority;
    if (payload.is_bf17 !== undefined) jsonPayload.is_bf17 = payload.is_bf17;
    if (payload.restrictions !== undefined)
      jsonPayload.restrictions = payload.restrictions;
    if (payload.status) jsonPayload.status = payload.status;
    if (payload.rejection_reason)
      jsonPayload.rejection_reason = payload.rejection_reason;

    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/existing-licenses/${licenseId}`,
      jsonPayload
    );
    return response.data as ExistingLicenseResponse;
  },

  /**
   * Delete an existing license (soft delete)
   */
  deleteExistingLicense: async (
    studentId: string,
    licenseId: string
  ): Promise<DeleteExistingLicenseResponse> => {
    const response = await accountApi.delete(
      `/fahrschule/students/${studentId}/existing-licenses/${licenseId}`
    );
    return response.data as DeleteExistingLicenseResponse;
  },

  /**
   * Verify an existing license (admin action)
   */
  verifyExistingLicense: async (
    studentId: string,
    licenseId: string
  ): Promise<ExistingLicenseResponse> => {
    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/existing-licenses/${licenseId}`,
      { status: 'VERIFIED' }
    );
    return response.data as ExistingLicenseResponse;
  },

  /**
   * Reject an existing license (admin action)
   */
  rejectExistingLicense: async (
    studentId: string,
    licenseId: string,
    rejectionReason: string
  ): Promise<ExistingLicenseResponse> => {
    const response = await accountApi.patch(
      `/fahrschule/students/${studentId}/existing-licenses/${licenseId}`,
      { status: 'REJECTED', rejection_reason: rejectionReason }
    );
    return response.data as ExistingLicenseResponse;
  },

  /**
   * Validate if an existing student is eligible for a specific class
   * Uses the student's actual database records (existing licenses, compliance docs)
   */
  validateForClass: async (
    studentId: string,
    classId: string
  ): Promise<ValidateForClassResponse> => {
    const response = await accountApi.get(
      `/fahrschule/students/${studentId}/validate/${classId}`
    );
    return response.data as ValidateForClassResponse;
  },
};

export default studentClassApi;
