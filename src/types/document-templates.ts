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
  template_content: string;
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
  template_content: string;
  document_type: DocumentType;
  fields: DocumentTemplateField[];
  expiry_days?: number;
  requires_signature: boolean;
  is_active: boolean;
}

export type UpdateDocumentTemplateData = Partial<CreateDocumentTemplateData>;

export interface DocumentTemplateFilters {
  document_type?: DocumentType;
  is_active?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DocumentTemplatePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DocumentTemplateListResponse {
  templates: DocumentTemplate[];
  pagination: DocumentTemplatePagination;
}

export interface DocumentTemplateResponse {
  success: boolean;
  message?: string;
  data?: DocumentTemplate | DocumentTemplateListResponse;
  errors?: Record<string, string>;
}

export type DocumentType =
  | 'AUSBILDUNGSVERTRAG'
  | 'AGB'
  | 'AUSBILDUNGSNACHWEIS'
  | 'PRUEFUNGSANTRAG'
  | 'DATENSCHUTZ'
  | 'EINVERSTAENDNISERKLAERUNG'
  | 'KOSTENVORANSCHLAG'
  | 'RECHNUNG'
  | 'BESCHEINIGUNG'
  | 'SONSTIGES'
  | 'COMPLETION_CERTIFICATE'
  | 'LEARNERS_PERMIT'
  | 'PROGRESS_REPORT'
  | 'TEST_RESULT'
  | 'MEDICAL_CLEARANCE'
  | 'INSURANCE_FORM';

export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'AUSBILDUNGSVERTRAG', label: 'Ausbildungsvertrag' },
  { value: 'AGB', label: 'AGB' },
  { value: 'AUSBILDUNGSNACHWEIS', label: 'Ausbildungsnachweis' },
  { value: 'PRUEFUNGSANTRAG', label: 'Prüfungsantrag' },
  { value: 'DATENSCHUTZ', label: 'Datenschutz' },
  { value: 'EINVERSTAENDNISERKLAERUNG', label: 'Einverständniserklärung' },
  { value: 'KOSTENVORANSCHLAG', label: 'Kostenvoranschlag' },
  { value: 'RECHNUNG', label: 'Rechnung' },
  { value: 'BESCHEINIGUNG', label: 'Bescheinigung' },
  { value: 'SONSTIGES', label: 'Sonstiges' },
  { value: 'COMPLETION_CERTIFICATE', label: 'Completion Certificate' },
  { value: 'LEARNERS_PERMIT', label: 'Learners Permit' },
  { value: 'PROGRESS_REPORT', label: 'Progress Report' },
  { value: 'TEST_RESULT', label: 'Test Result' },
  { value: 'MEDICAL_CLEARANCE', label: 'Medical Clearance' },
  { value: 'INSURANCE_FORM', label: 'Insurance Form' },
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
