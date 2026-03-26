import { accountApi } from '@/utils/api-core';
import apiClient from '@/lib/api-client';
import { AxiosResponse } from 'axios';

// Type for File reference (from S3)
export type TFile = {
  id: string;
  url: string;
  original_name: string;
  size: number;
  type: string;
};

// Type for Company Settings
export type TCompanySettings = {
  id: string;
  // Basic Info
  company_name: string;
  company_email?: string | null;
  company_website?: string | null;
  company_phone_1?: string | null;
  company_phone_2?: string | null;
  // Address
  address?: string | null;
  city?: string | null;
  postcode?: string | null;
  country?: string | null;
  // Legal Info
  tax_id?: string | null;
  vat_number?: string | null;
  registration_number?: string | null;
  registration_court?: string | null;
  managing_directors?: string | null;
  // Legal Document URLs
  privacy_policy_url?: string | null;
  terms_of_service_url?: string | null;
  imprint_url?: string | null;
  // Social Media
  facebook_url?: string | null;
  instagram_url?: string | null;
  twitter_url?: string | null;
  linkedin_url?: string | null;
  youtube_url?: string | null;
  tiktok_url?: string | null;
  // Branding
  logo_file_id?: string | null;
  favicon_file_id?: string | null;
  primary_color?: string | null;
  secondary_color?: string | null;
  logo_file?: TFile | null;
  favicon_file?: TFile | null;
  // Banking
  bank_name?: string | null;
  bank_iban?: string | null;
  bank_bic?: string | null;
  bank_account_holder?: string | null;
  // Credit Limits
  default_student_credit_limit?: number | string | null;
  default_benefactor_credit_limit?: number | string | null;
  // Billing Configuration
  billing_timing?: 'IMMEDIATE' | 'ON_COMPLETION' | null;
  // Payment Reminder Settings (Mahnwesen)
  payment_reminder_enabled?: boolean | null;
  payment_reminder_first_days?: number | null;
  payment_reminder_second_days?: number | null;
  payment_reminder_final_days?: number | null;
  payment_reminder_restrict_booking?: boolean | null;
  auto_mark_overdue?: boolean | null;
  // Invoice Configuration
  default_tax_rate?: number | string | null;
  invoice_payment_terms_days?: number | null;
  invoice_footer_text?: string | null;
  invoice_terms_conditions?: string | null;
  invoice_legal_disclaimer?: string | null;
  invoice_payment_instructions?: string | null;
  // Invoice Display Toggles
  invoice_show_tax_id?: boolean;
  invoice_show_vat_number?: boolean;
  invoice_show_registration?: boolean;
  invoice_show_court?: boolean;
  invoice_show_directors?: boolean;
  invoice_show_contact?: boolean;
  invoice_hide_bank_when_paid?: boolean;
  // Cost Estimate Settings
  cost_estimate_retention_days?: number | null;
  // Opening Hours
  monday_is_open?: boolean;
  monday_open_time?: string | null;
  monday_close_time?: string | null;
  tuesday_is_open?: boolean;
  tuesday_open_time?: string | null;
  tuesday_close_time?: string | null;
  wednesday_is_open?: boolean;
  wednesday_open_time?: string | null;
  wednesday_close_time?: string | null;
  thursday_is_open?: boolean;
  thursday_open_time?: string | null;
  thursday_close_time?: string | null;
  friday_is_open?: boolean;
  friday_open_time?: string | null;
  friday_close_time?: string | null;
  saturday_is_open?: boolean;
  saturday_open_time?: string | null;
  saturday_close_time?: string | null;
  sunday_is_open?: boolean;
  sunday_open_time?: string | null;
  sunday_close_time?: string | null;
  // Scheduling Defaults
  scheduling_slot_increment_minutes?: number;
  scheduling_lesson_duration_minutes?: number;
  scheduling_default_start_time?: string;
  scheduling_default_end_time?: string;
  scheduling_booking_request_expiry_hours?: number;
  scheduling_booking_window_days?: number;
  scheduling_minimum_notice_hours?: number;
  // Vehicle Buffer Settings
  vehicle_buffer_enabled?: boolean;
  vehicle_buffer_minutes?: number;
  // Leave Management
  leave_types_requiring_approval?: string | null; // JSON array of BlockReason values
  // ADK (Ausbildungsdiagrammkarte)
  adk_enabled?: boolean;
  adk_student_notes_visible?: boolean;
  adk_prompt_after_completion?: boolean;
  // Email Override
  email_override_enabled?: boolean;
  email_override_address?: string | null;
  // Security Settings
  two_factor_enforcement?: 'OPTIONAL' | 'REQUIRED_ALL' | null;
  // Timestamps
  created_at: string;
  updated_at?: string | null;
};

// Type for update payload (exclude file IDs and timestamps)
export type TCompanySettingsUpdate = Omit<
  TCompanySettings,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'logo_file_id'
  | 'favicon_file_id'
  | 'logo_file'
  | 'favicon_file'
>;

// Cancellation Policy Types
export type TCancellationPolicyTier = {
  id: string;
  hours_before: number;
  fee_percent: number;
};

export type TCancellationPolicySettings = {
  enabled: boolean;
  default_cancellation_window_hours: number;
  default_late_cancellation_fee_percent: number;
  tiers: TCancellationPolicyTier[];
};

export type TCancellationPolicyUpdate = {
  enabled: boolean;
  default_cancellation_window_hours: number;
  default_late_cancellation_fee_percent: number;
  tiers: Omit<TCancellationPolicyTier, 'id'>[];
};

export type TCancellationPolicyResponse = {
  data: TCancellationPolicySettings;
  message?: string;
};

// API response with message
export type TCompanySettingsResponse = {
  data: TCompanySettings;
  message: string;
};

export const companySettingsData = {
  // Get company settings (singleton)
  get: async (): Promise<AxiosResponse<TCompanySettings>> => {
    const response = await accountApi.get('/fahrschule/company-settings');
    return response;
  },

  // Update company settings
  update: async (
    data: Partial<TCompanySettingsUpdate>
  ): Promise<AxiosResponse<TCompanySettingsResponse>> => {
    const response = await accountApi.put('/fahrschule/company-settings', data);
    return response;
  },

  // Upload logo
  uploadLogo: async (
    file: File
  ): Promise<AxiosResponse<TCompanySettingsResponse>> => {
    const formData = new FormData();
    formData.append('logo', file);
    const response = await apiClient.post(
      '/fahrschule/company-settings/logo',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response;
  },

  // Delete logo
  deleteLogo: async (): Promise<AxiosResponse<TCompanySettingsResponse>> => {
    const response = await accountApi.delete(
      '/fahrschule/company-settings/logo'
    );
    return response;
  },

  // Upload favicon
  uploadFavicon: async (
    file: File
  ): Promise<AxiosResponse<TCompanySettingsResponse>> => {
    const formData = new FormData();
    formData.append('favicon', file);
    const response = await apiClient.post(
      '/fahrschule/company-settings/favicon',
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response;
  },

  // Delete favicon
  deleteFavicon: async (): Promise<AxiosResponse<TCompanySettingsResponse>> => {
    const response = await accountApi.delete(
      '/fahrschule/company-settings/favicon'
    );
    return response;
  },

  // Get cancellation policy settings
  getCancellationPolicy: async (): Promise<
    AxiosResponse<TCancellationPolicyResponse>
  > => {
    const response = await accountApi.get(
      '/fahrschule/company-settings/cancellation-policy'
    );
    return response;
  },

  // Update cancellation policy settings
  updateCancellationPolicy: async (
    data: TCancellationPolicyUpdate
  ): Promise<AxiosResponse<TCancellationPolicyResponse>> => {
    const response = await accountApi.put(
      '/fahrschule/company-settings/cancellation-policy',
      data
    );
    return response;
  },
};
