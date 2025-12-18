import { TFile } from '@/data/api/helper/fahrschule/upload';

/**
 * Compliance Document Types enum
 * These are the required documents students must submit for their driving license application
 */
export const COMPLIANCE_DOCUMENT_TYPES = [
  'FIRST_AID', // Erste Hilfe Kurs (lifetime validity, no expiry)
  'EYE_TEST_GROUP1', // Sehtest for B, BE, A classes (2-year validity)
  'EYE_TEST_GROUP2', // Augenärztliches Gutachten for C, D classes (5-year validity)
  'MEDICAL_EXAM', // Ärztliche Untersuchung for C, D classes (5-year validity)
  'BIOMETRIC_PHOTO', // Passbild for license application
] as const;

export type ComplianceDocumentType = (typeof COMPLIANCE_DOCUMENT_TYPES)[number];

/**
 * Compliance Document Status enum
 */
export const COMPLIANCE_DOCUMENT_STATUSES = [
  'PENDING_SUBMISSION', // Not yet submitted by student
  'PENDING_VERIFICATION', // Submitted, awaiting admin review
  'VERIFIED', // Admin has verified the document
  'REJECTED', // Admin rejected (invalid document)
  'EXPIRED', // Document has passed its expiry date
] as const;

export type ComplianceDocumentStatus =
  (typeof COMPLIANCE_DOCUMENT_STATUSES)[number];

/**
 * Compliance Document Type
 * Represents a student's compliance document record
 */
export type TComplianceDocument = {
  id: string;
  student_id: string;
  document_type: ComplianceDocumentType;
  document_type_name?: string;
  issue_date: string;
  expiry_date?: string | null;
  issuer_name?: string | null;
  certificate_number?: string | null;
  status: ComplianceDocumentStatus;
  status_name?: string;
  verified_by?: string | null;
  verified_at?: string | null;
  rejection_reason?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string;
  file?: TFile | null;
  verifier?: {
    id: string;
    email: string;
  } | null;
};

/**
 * Compliance Document Create payload
 */
export type TComplianceDocumentCreatePayload = {
  document_type: ComplianceDocumentType;
  issue_date: string;
  expiry_date?: string | null;
  issuer_name?: string | null;
  certificate_number?: string | null;
  file_id?: string | null;
  notes?: string | null;
};

/**
 * Compliance Document Update payload
 */
export type TComplianceDocumentUpdatePayload = {
  issue_date?: string;
  expiry_date?: string | null;
  issuer_name?: string | null;
  certificate_number?: string | null;
  file_id?: string | null;
  notes?: string | null;
  status?: ComplianceDocumentStatus;
  rejection_reason?: string | null;
};

/**
 * API Response wrapper type
 */
export type TComplianceDocumentResponse<T> = {
  data: T;
  message?: string;
  success?: boolean;
};

/**
 * Validation document item in validation response
 */
export type TValidationDocument = {
  type: ComplianceDocumentType;
  typeName: string;
  required: boolean;
  status: 'missing' | 'pending' | 'verified' | 'expired' | 'rejected';
  expiryDate?: string;
  isExpired?: boolean;
};

/**
 * Validation result from validate endpoint
 */
export type TValidationResult = {
  isValid: boolean;
  documents: TValidationDocument[];
  missingDocuments: ComplianceDocumentType[];
  missingDocumentNames: string[];
  expiredDocuments: ComplianceDocumentType[];
  expiredDocumentNames: string[];
  message: string;
};

/**
 * Document type display names for UI (fallback if API doesn't provide)
 */
export const DOCUMENT_TYPE_LABELS: Record<
  ComplianceDocumentType,
  { de: string; en: string }
> = {
  FIRST_AID: { de: 'Erste Hilfe Kurs', en: 'First Aid Course' },
  EYE_TEST_GROUP1: { de: 'Sehtest (Klasse B, A)', en: 'Eye Test (Class B, A)' },
  EYE_TEST_GROUP2: {
    de: 'Augenärztliches Gutachten (Klasse C, D)',
    en: 'Ophthalmological Certificate (Class C, D)',
  },
  MEDICAL_EXAM: {
    de: 'Ärztliche Untersuchung',
    en: 'Medical Examination',
  },
  BIOMETRIC_PHOTO: { de: 'Biometrisches Passbild', en: 'Biometric Photo' },
};

/**
 * Document status display names for UI (fallback if API doesn't provide)
 */
export const DOCUMENT_STATUS_LABELS: Record<
  ComplianceDocumentStatus,
  { de: string; en: string }
> = {
  PENDING_SUBMISSION: {
    de: 'Ausstehend',
    en: 'Pending Submission',
  },
  PENDING_VERIFICATION: {
    de: 'Wartet auf Prüfung',
    en: 'Pending Verification',
  },
  VERIFIED: { de: 'Verifiziert', en: 'Verified' },
  REJECTED: { de: 'Abgelehnt', en: 'Rejected' },
  EXPIRED: { de: 'Abgelaufen', en: 'Expired' },
};

/**
 * Document types that don't expire
 */
export const NON_EXPIRING_DOCUMENT_TYPES: ComplianceDocumentType[] = [
  'FIRST_AID',
];

/**
 * Check if a document type expires
 */
export const documentTypeExpires = (type: ComplianceDocumentType): boolean => {
  return !NON_EXPIRING_DOCUMENT_TYPES.includes(type);
};
