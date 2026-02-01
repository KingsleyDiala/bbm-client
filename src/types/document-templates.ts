import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TStudent } from 'store/fs-manager/types';

export interface DocumentTemplateField {
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox';
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[]; // For select fields
  min?: number; // For number fields
  max?: number; // For number fields
}

export interface DocumentTemplate {
  id: string;
  name: string;
  description?: string;
  template_content: any; // Changed to support JSON content from TipTap editor
  document_type: DocumentType;
  fields: DocumentTemplateField[];
  fields_count?: number;
  expiry_days?: number;
  requires_signature: boolean;
  is_active: boolean;
  usage_count?: number;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
}

export interface CreateDocumentTemplateData {
  name: string;
  description?: string;
  template_content: any; // Changed to support JSON content from TipTap editor
  document_type: DocumentType;
  template_variables?: Record<string, any>;
  is_required?: boolean;
  legal_basis?: string;
  retention_period_days?: number;
  auto_generate?: boolean;
  requires_signature?: boolean;
  priority?: 'HIGH' | 'MEDIUM' | 'LOW';
  branch_ids?: string[];
  applicable_classes?: string[];
  fields?: DocumentTemplateField[]; // Made optional since backend doesn't use it directly
  status?: TDocumentTemplateStatus;
}

export type UpdateDocumentTemplateData = Partial<CreateDocumentTemplateData>;

export interface DocumentTemplateFilters {
  document_type?: DocumentType;
  is_active?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

// Legacy interface - kept for backward compatibility during transition
export interface DocumentTemplatePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Updated response interface without pagination metadata
export interface DocumentTemplateListResponse {
  success: boolean;
  data: TDocumentTemplate[];
}

// Legacy response interface - kept for backward compatibility
export interface LegacyDocumentTemplateListResponse {
  success: boolean;
  data: TDocumentTemplate[];
  pagination: DocumentTemplatePagination;
}

export interface DocumentTemplateResponse {
  success: boolean;
  message?: string;
  data?: DocumentTemplate | DocumentTemplateListResponse;
  errors?: Record<string, string>;
}

// Document type values - must match backend Prisma enum
export type DocumentType =
  | 'TRAINING_CONTRACT'
  | 'TERMS_AND_CONDITIONS'
  | 'TRAINING_CERTIFICATE'
  | 'EXAM_APPLICATION'
  | 'DATA_PROTECTION'
  | 'CONSENT_FORM'
  | 'COST_ESTIMATE'
  | 'CERTIFICATE'
  | 'EXCUSE_LETTER'
  | 'OTHER';

// Document type configuration for API and translations
// Values match backend Prisma DocumentType enum
export const DOCUMENT_TYPES: { value: DocumentType; translationKey: string }[] =
  [
    {
      value: 'TRAINING_CONTRACT',
      translationKey: 'table.documentTypes.training_contract',
    },
    {
      value: 'TERMS_AND_CONDITIONS',
      translationKey: 'table.documentTypes.terms_and_conditions',
    },
    {
      value: 'TRAINING_CERTIFICATE',
      translationKey: 'table.documentTypes.training_certificate',
    },
    {
      value: 'EXAM_APPLICATION',
      translationKey: 'table.documentTypes.exam_application',
    },
    {
      value: 'DATA_PROTECTION',
      translationKey: 'table.documentTypes.data_protection',
    },
    {
      value: 'CONSENT_FORM',
      translationKey: 'table.documentTypes.consent_form',
    },
    {
      value: 'COST_ESTIMATE',
      translationKey: 'table.documentTypes.cost_estimate',
    },
    {
      value: 'CERTIFICATE',
      translationKey: 'table.documentTypes.certificate',
    },
    {
      value: 'EXCUSE_LETTER',
      translationKey: 'table.documentTypes.excuse_letter',
    },
    { value: 'OTHER', translationKey: 'table.documentTypes.other' },
  ];

export const FIELD_TYPES: {
  value: DocumentTemplateField['type'];
  label: string;
}[] = [
  { value: 'text', label: 'Text Input' },
  { value: 'number', label: 'Number' },
  { value: 'date', label: 'Date' },
  { value: 'select', label: 'Dropdown' },
  { value: 'textarea', label: 'Text Area' },
  { value: 'checkbox', label: 'Checkbox' },
];

// Template Dependencies Types
export interface TemplateDependencyBranch {
  id: string;
  name: string;
  address: string;
  city: string;
  postcode: string;
}

export interface TemplateDependencyClass {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface TemplateDependencyDocumentType {
  value: DocumentType;
  label: string;
  description: string;
}

export interface TemplateDependencyPriority {
  value: 'HIGH' | 'MEDIUM' | 'LOW';
  label: string;
}

export interface TemplateDependencyStatus {
  value: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  label: string;
}

export interface DocumentTemplateDependencies {
  branches: TemplateDependencyBranch[];
  classes: TemplateDependencyClass[];
  documentTypes: TemplateDependencyDocumentType[];
  documentPriorities: TemplateDependencyPriority[];
  documentStatuses: TemplateDependencyStatus[];
}

// Document Template Types
export interface TDocumentTemplate {
  id: string;
  name: string;
  description?: string | null;
  document_type: DocumentType;
  template_content: any; // Changed to support JSON content from TipTap editor
  template_variables?: any | null; // JSON type
  version: string;
  status: TDocumentTemplateStatus;
  is_required: boolean;
  legal_basis?: string | null;
  retention_period_days?: number | null;
  auto_generate: boolean;
  requires_signature: boolean;
  priority: TDocumentPriority;
  created_by?: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  archived_at?: Date | null;
  applicable_classes: string[];
  // Relations
  branches: TBranch[];
  template_versions: TDocumentTemplateVersion[];
  student_documents: TStudentDocument[];
}

export interface TDocumentTemplateVersion {
  id: string;
  template_id: string;
  version: string;
  template_content: any; // Changed to support JSON content from TipTap editor
  template_variables?: any | null; // JSON type
  change_notes?: string | null;
  created_by?: string | null;
  created_at: Date;
  is_active: boolean;
  // Relations
  template: DocumentTemplate;
}

export interface TStudentDocument {
  id: string;
  student_id: string;
  template_id: string;
  document_name: string;
  document_type: DocumentType;
  status: TStudentDocumentStatus;
  generated_content?: string | null;
  pdf_file_id?: string | null;
  variables_data?: any | null; // JSON type
  generated_at?: Date | null;
  signed_at?: Date | null;
  signature_file_id?: string | null;
  expires_at?: Date | null;
  notes?: string | null;
  created_by?: string | null;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  archived_at?: Date | null;
  compliance_checked_at?: Date | null;
  compliance_checked_by?: string | null;
  gdpr_consent_given: boolean;
  gdpr_consent_at?: Date | null;
  signature_required?: boolean;
  version_used?: string | null;
  /** Number of user signatures required (excludes drivingSchool which is auto-embedded) */
  required_signatures_count?: number;
  /** Number of signatures already completed */
  completed_signatures_count?: number;
  // Relations
  pdf_file?: File | null;
  signature_file?: File | null;
  student: TStudent;
  template: DocumentTemplate;
}

export interface TDocumentCategory {
  id: string;
  name: string;
  description?: string | null;
  color_code?: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  archived_at?: Date | null;
}

// Enums
export enum TDocumentTemplateStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
  DRAFT = 'DRAFT',
}

export enum TStudentDocumentStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
  SIGNED = 'SIGNED',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
  EXPIRED = 'EXPIRED',
}

// Document type enum - must match backend Prisma DocumentType enum
export enum EDocumentType {
  TRAINING_CONTRACT = 'TRAINING_CONTRACT',
  TERMS_AND_CONDITIONS = 'TERMS_AND_CONDITIONS',
  TRAINING_CERTIFICATE = 'TRAINING_CERTIFICATE',
  EXAM_APPLICATION = 'EXAM_APPLICATION',
  DATA_PROTECTION = 'DATA_PROTECTION',
  CONSENT_FORM = 'CONSENT_FORM',
  COST_ESTIMATE = 'COST_ESTIMATE',
  CERTIFICATE = 'CERTIFICATE',
  EXCUSE_LETTER = 'EXCUSE_LETTER',
  OTHER = 'OTHER',
}

export enum TDocumentPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// Multi-signature types for consent forms
export type SignatureType =
  | 'student'
  | 'guardian1'
  | 'guardian2'
  | 'drivingSchool';

export interface SignatureStatus {
  signed: boolean;
  signedAt?: string | null;
  required: boolean;
  signerName?: string | null;
  actualSignerName?: string | null;
}

export interface DocumentSignatureStatusResponse {
  documentId: string;
  fullySignedRequired: boolean;
  /** Whether the driving school signature is configured in layout settings */
  drivingSchoolSignatureConfigured: boolean;
  drivingSchool: SignatureStatus;
  student: SignatureStatus;
  guardian1: SignatureStatus;
  guardian2: SignatureStatus;
}

export interface SignDocumentParams {
  signatureType: SignatureType;
  signerName?: string;
  confirmedIdentity: boolean;
}
