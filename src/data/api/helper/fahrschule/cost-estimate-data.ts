import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// ============================================================================
// ENUMS
// ============================================================================

export enum CostEstimateStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  EXPIRED = 'EXPIRED',
}

export enum CostEstimateType {
  STUDENT = 'STUDENT',
  CUSTOM = 'CUSTOM',
}

// ============================================================================
// UTILITY FUNCTIONS & CONSTANTS
// ============================================================================

/**
 * Status badge colors for cost estimate status display
 */
export const COST_ESTIMATE_STATUS_COLORS: Record<
  string,
  'secondary' | 'info' | 'success' | 'danger' | 'warning'
> = {
  DRAFT: 'secondary',
  SENT: 'success',
  EXPIRED: 'danger',
};

// ============================================================================
// TYPES
// ============================================================================

export interface CostEstimateLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  category?: string;
  tax_rate?: number;
}

export interface CostEstimateStudent {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  telephone: string | null;
  address: string | null;
  city: string | null;
  postcode: string | null;
}

export interface CostEstimateClass {
  id: string;
  name: string;
  category: string | null;
}

export interface CostEstimatePriceList {
  id: string;
  name: string;
}

export interface CostEstimateFile {
  id: string;
  url: string;
  name: string;
}

export interface CostEstimate {
  id: string;
  estimate_number: number;
  estimate_number_formatted: string | null;
  type: CostEstimateType;
  status: CostEstimateStatus;
  student_id: string | null;
  recipient_name: string;
  recipient_email: string | null;
  recipient_phone: string | null;
  recipient_address: string | null;
  recipient_city: string | null;
  recipient_postcode: string | null;
  class_id: string;
  price_list_id: string;
  line_items: CostEstimateLineItem[];
  subtotal: number;
  discount_type: 'PERCENTAGE' | 'FIXED' | null;
  discount_value: number | null;
  discount_amount: number | null;
  tax_amount: number;
  total_amount: number;
  valid_until: string;
  notes: string | null;
  pdf_file_id: string | null;
  sent_at: string | null;
  sent_to_email: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  expires_at: string;
  deleted_at: string | null;
  // Relations
  student: CostEstimateStudent | null;
  class: CostEstimateClass;
  price_list: CostEstimatePriceList;
  pdf_file: CostEstimateFile | null;
}

export interface CreateCostEstimateInput {
  type: CostEstimateType;
  student_id?: string | null;
  recipient_name: string;
  recipient_email?: string | null;
  recipient_phone?: string | null;
  recipient_address?: string | null;
  recipient_city?: string | null;
  recipient_postcode?: string | null;
  class_id: string;
  price_list_id: string;
  line_items: CostEstimateLineItem[];
  discount_type?: 'PERCENTAGE' | 'FIXED' | null;
  discount_value?: number | null;
  notes?: string | null;
  valid_days?: number;
}

export interface UpdateCostEstimateInput {
  recipient_name?: string;
  recipient_email?: string | null;
  recipient_phone?: string | null;
  recipient_address?: string | null;
  recipient_city?: string | null;
  recipient_postcode?: string | null;
  line_items?: CostEstimateLineItem[];
  discount_type?: 'PERCENTAGE' | 'FIXED' | null;
  discount_value?: number | null;
  notes?: string | null;
}

export interface CostEstimateFilters {
  status?: CostEstimateStatus;
  type?: CostEstimateType;
  student_id?: string;
  search?: string;
  from_date?: string;
  to_date?: string;
}

export interface ListCostEstimatesParams {
  filters?: CostEstimateFilters;
  page?: number;
  limit?: number;
  sortBy?: 'created_at' | 'estimate_number' | 'total_amount' | 'valid_until';
  sortOrder?: 'asc' | 'desc';
}

export interface ListCostEstimatesResponse {
  data: CostEstimate[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SendCostEstimateInput {
  email: string;
  message?: string;
}

export interface ConversionData {
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  postcode: string | null;
  class_id: string;
  price_list_id: string;
}

// ============================================================================
// API FUNCTIONS
// ============================================================================

const API_BASE = '/fahrschule/cost-estimates';

/**
 * List all cost estimates with pagination and filters
 */
export async function getCostEstimates(
  params?: ListCostEstimatesParams
): Promise<ListCostEstimatesResponse> {
  const queryParams = new URLSearchParams();

  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
  if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

  if (params?.filters) {
    const { filters } = params;
    if (filters.status) queryParams.append('status', filters.status);
    if (filters.type) queryParams.append('type', filters.type);
    if (filters.student_id)
      queryParams.append('student_id', filters.student_id);
    if (filters.search) queryParams.append('search', filters.search);
    if (filters.from_date) queryParams.append('from_date', filters.from_date);
    if (filters.to_date) queryParams.append('to_date', filters.to_date);
  }

  const queryString = queryParams.toString();
  const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

  const response: AxiosResponse<ListCostEstimatesResponse> =
    await apiClient.get(url);
  return response.data;
}

/**
 * Get a single cost estimate by ID
 */
export async function getCostEstimate(id: string): Promise<CostEstimate> {
  const response: AxiosResponse<{ data: CostEstimate }> = await apiClient.get(
    `${API_BASE}/${id}`
  );
  return response.data.data;
}

/**
 * Create a new cost estimate
 */
export async function createCostEstimate(
  input: CreateCostEstimateInput
): Promise<CostEstimate> {
  const response: AxiosResponse<{ data: CostEstimate; message: string }> =
    await apiClient.post(API_BASE, input);
  return response.data.data;
}

/**
 * Update an existing cost estimate (only DRAFT status)
 */
export async function updateCostEstimate(
  id: string,
  input: UpdateCostEstimateInput
): Promise<CostEstimate> {
  const response: AxiosResponse<{ data: CostEstimate; message: string }> =
    await apiClient.put(`${API_BASE}/${id}`, input);
  return response.data.data;
}

/**
 * Delete a cost estimate
 */
export async function deleteCostEstimate(id: string): Promise<void> {
  await apiClient.delete(`${API_BASE}/${id}`);
}

/**
 * Generate PDF for a cost estimate
 */
export async function generateCostEstimatePdf(
  id: string
): Promise<{ url: string; file_id: string }> {
  const response: AxiosResponse<{
    data: { url: string; file_id: string };
    message: string;
  }> = await apiClient.post(`${API_BASE}/${id}/pdf`);
  return response.data.data;
}

/**
 * Get PDF URL for a cost estimate
 */
export async function getCostEstimatePdfUrl(id: string): Promise<string> {
  const response: AxiosResponse<{ data: { url: string }; message: string }> =
    await apiClient.get(`${API_BASE}/${id}/pdf`);
  return response.data.data.url;
}

/**
 * Send cost estimate via email
 */
export async function sendCostEstimate(
  id: string,
  input: SendCostEstimateInput
): Promise<CostEstimate> {
  const response: AxiosResponse<{ data: CostEstimate; message: string }> =
    await apiClient.post(`${API_BASE}/${id}/send`, input);
  return response.data.data;
}

/**
 * Get conversion data for a custom cost estimate
 */
export async function getCostEstimateConversionData(
  id: string
): Promise<ConversionData> {
  const response: AxiosResponse<{ data: ConversionData; message: string }> =
    await apiClient.get(`${API_BASE}/${id}/convert`);
  return response.data.data;
}

/**
 * Download cost estimate PDF
 */
export async function downloadCostEstimatePdf(
  id: string,
  filename: string
): Promise<void> {
  const pdfUrl = await getCostEstimatePdfUrl(id);

  // Fetch the PDF blob
  const response = await fetch(pdfUrl);
  const blob = await response.blob();

  // Create download link
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Get status display info
 */
export function getCostEstimateStatusDisplay(status: CostEstimateStatus): {
  label: string;
  color: 'gray' | 'green' | 'red';
} {
  switch (status) {
    case CostEstimateStatus.DRAFT:
      return { label: 'Entwurf', color: 'gray' };
    case CostEstimateStatus.SENT:
      return { label: 'Versendet', color: 'green' };
    case CostEstimateStatus.EXPIRED:
      return { label: 'Abgelaufen', color: 'red' };
    default:
      return { label: status, color: 'gray' };
  }
}

/**
 * Get type display info
 */
export function getCostEstimateTypeDisplay(type: CostEstimateType): {
  label: string;
  color: 'blue' | 'purple';
} {
  switch (type) {
    case CostEstimateType.STUDENT:
      return { label: 'Fahrschüler', color: 'blue' };
    case CostEstimateType.CUSTOM:
      return { label: 'Individuell', color: 'purple' };
    default:
      return { label: type, color: 'blue' };
  }
}
