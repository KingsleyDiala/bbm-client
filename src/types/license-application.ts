/**
 * License Application Types
 * Tracks TÜV application status for students - prerequisite for exam booking
 */

// Application Status Enum
export enum ApplicationStatus {
  NOT_STARTED = 'NOT_STARTED',
  DOCUMENTS_PENDING = 'DOCUMENTS_PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED',
}

// Status array for validation
export const APPLICATION_STATUSES = [
  'NOT_STARTED',
  'DOCUMENTS_PENDING',
  'SUBMITTED',
  'APPROVED',
  'REJECTED',
  'EXPIRED',
] as const;

export type ApplicationStatusType = (typeof APPLICATION_STATUSES)[number];

// Related class info
export interface TLicenseApplicationClass {
  id: string;
  name: string;
}

// Main License Application entity
export interface TLicenseApplication {
  id: string;
  student_id: string;
  class_id: string;
  status: ApplicationStatus;
  submission_date: string | null;
  approval_date: string | null;
  expiry_date: string | null;
  rejection_reason: string | null;
  authority_reference: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  class: TLicenseApplicationClass;
}

// Create request body
export interface CreateLicenseApplicationBody {
  class_id: string;
  status?: ApplicationStatus;
  submission_date?: string | null;
  approval_date?: string | null;
  expiry_date?: string | null;
  rejection_reason?: string | null;
  authority_reference?: string | null;
  notes?: string | null;
}

// Update request body
export interface UpdateLicenseApplicationBody {
  status?: ApplicationStatus;
  submission_date?: string | null;
  approval_date?: string | null;
  expiry_date?: string | null;
  rejection_reason?: string | null;
  authority_reference?: string | null;
  notes?: string | null;
}

// API Response types
export interface LicenseApplicationApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LicenseApplicationErrorResponse {
  success: false;
  error: string;
}

// Validation check result
export interface ApplicationCheck {
  passed: boolean;
  message: string;
}

// Full validation response (from /validate/:classId endpoint)
export interface ExamEligibilityValidation {
  canBook: boolean;
  reasons: string[];
  checks: {
    ageCheck: ApplicationCheck;
    complianceCheck: ApplicationCheck;
    prerequisiteCheck: ApplicationCheck;
    duplicateCheck: ApplicationCheck;
    applicationCheck: ApplicationCheck;
    trainingProgressCheck: ApplicationCheck;
    documentSignatureCheck: ApplicationCheck;
  };
}

// Status display helpers
export const APPLICATION_STATUS_LABELS: Record<
  ApplicationStatus,
  { en: string; de: string }
> = {
  [ApplicationStatus.NOT_STARTED]: { en: 'Not Started', de: 'Nicht gestartet' },
  [ApplicationStatus.DOCUMENTS_PENDING]: {
    en: 'Documents Pending',
    de: 'Dokumente ausstehend',
  },
  [ApplicationStatus.SUBMITTED]: { en: 'Submitted', de: 'Eingereicht' },
  [ApplicationStatus.APPROVED]: { en: 'Approved', de: 'Genehmigt' },
  [ApplicationStatus.REJECTED]: { en: 'Rejected', de: 'Abgelehnt' },
  [ApplicationStatus.EXPIRED]: { en: 'Expired', de: 'Abgelaufen' },
};

// Status color mapping for badges
export const APPLICATION_STATUS_COLORS: Record<ApplicationStatus, string> = {
  [ApplicationStatus.NOT_STARTED]: 'secondary',
  [ApplicationStatus.DOCUMENTS_PENDING]: 'warning',
  [ApplicationStatus.SUBMITTED]: 'info',
  [ApplicationStatus.APPROVED]: 'success',
  [ApplicationStatus.REJECTED]: 'danger',
  [ApplicationStatus.EXPIRED]: 'warning',
};

// Helper to check if application allows exam booking
export const canBookExamWithStatus = (status: ApplicationStatus): boolean => {
  return status === ApplicationStatus.APPROVED;
};

// Helper to check if application is expired
export const isApplicationExpired = (
  application: TLicenseApplication
): boolean => {
  if (!application.expiry_date) return false;
  return new Date(application.expiry_date) < new Date();
};

// Helper to get days until expiry
export const getDaysUntilExpiry = (
  expiryDate: string | null
): number | null => {
  if (!expiryDate) return null;
  const expiry = new Date(expiryDate);
  const today = new Date();
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Expired application response from API
export interface ExpiredApplication {
  id: string;
  student_id: string;
  class_id: string;
  class_name: string;
  status: string;
  submission_date: string | null;
  approval_date: string | null;
  expiry_date: string | null;
  created_at: string;
  can_reapply: boolean;
}

// Reapply eligibility check response
export interface ReapplyEligibility {
  eligible: boolean;
  class_id: string;
  class_name: string;
  expired_application_id: string | null;
  expiry_date: string | null;
  has_new_application: boolean;
  reason?: string;
}

// Exam eligibility check response
export interface ExamEligibilityResponse {
  eligible: boolean;
  class_id: string;
  class_name: string;
  exam_type: 'THEORY' | 'PRACTICAL';
  reason?: string;
  application_status?: ApplicationStatus;
  expiry_date?: string | null;
}
