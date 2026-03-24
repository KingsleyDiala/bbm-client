import { accountApi } from '@/utils/api-core';
import { AxiosResponse } from 'axios';

// ============================================================
// Types
// ============================================================

export type TWebsiteContentBlock = {
  id: string;
  page: string;
  section: string;
  language: string;
  content: Record<string, unknown>;
  image_id?: string | null;
  sort_order: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  published_at?: string | null;
  image?: { id: string; url: string } | null;
};

export type TWebsiteFaq = {
  id: string;
  category: string;
  language: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
};

export type TWebsiteTestimonial = {
  id: string;
  name: string;
  language: string;
  content: string;
  rating: number;
  image_id?: string | null;
  course_name?: string | null;
  is_active: boolean;
  sort_order: number;
  image?: { id: string; url: string } | null;
};

export type TWebsiteLegalPage = {
  id: string;
  slug: string;
  language: string;
  title: string;
  content: string;
  status: 'DRAFT' | 'PUBLISHED';
  published_at?: string | null;
};

export type TRegistrationLead = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  birthday?: string | null;
  address?: string | null;
  city?: string | null;
  postcode?: string | null;
  class_id?: string | null;
  branch_id?: string | null;
  message?: string | null;
  language: string;
  status: string;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  rejection_reason?: string | null;
  payment_link_url?: string | null;
  payment_link_sent_at?: string | null;
  payment_completed_at?: string | null;
  student_id?: string | null;
  ip_address?: string | null;
  created_at: string;
  documents?: Array<{
    id: string;
    label?: string | null;
    file: { id: string; url: string; original_name: string };
  }>;
};

export type TContactFormSubmission = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  branch_id?: string | null;
  language: string;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
};

export type TWebsiteSettings = {
  id: string;
  whatsapp_number?: string | null;
  whatsapp_message?: string | null;
  whatsapp_enabled: boolean;
  ga4_measurement_id?: string | null;
  default_contact_email?: string | null;
  default_contact_phone?: string | null;
  meta_title_suffix?: string | null;
};

type ApiResponse<T> = { data: T; message?: string };
type PaginatedResponse<T> = {
  data: {
    leads?: T[];
    submissions?: T[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
  };
};

// ============================================================
// API Methods
// ============================================================

export const websiteApi = {
  // --- Content Blocks ---
  getContent: (page: string, language: string): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock[]>>> =>
    accountApi.get(`/website/content/${page}/${language}`),

  upsertContent: (data: Partial<TWebsiteContentBlock>): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock>>> =>
    accountApi.put('/website/content', data),

  publishContent: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock>>> =>
    accountApi.post(`/website/content/${id}/publish`),

  unpublishContent: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock>>> =>
    accountApi.post(`/website/content/${id}/unpublish`),

  deleteContent: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/content/${id}`),

  // --- FAQs ---
  getFaqs: (params?: { language?: string; category?: string }): Promise<AxiosResponse<ApiResponse<TWebsiteFaq[]>>> =>
    accountApi.get('/website/faqs', { params }),

  createFaq: (data: Partial<TWebsiteFaq>): Promise<AxiosResponse<ApiResponse<TWebsiteFaq>>> =>
    accountApi.post('/website/faqs', data),

  updateFaq: (id: string, data: Partial<TWebsiteFaq>): Promise<AxiosResponse<ApiResponse<TWebsiteFaq>>> =>
    accountApi.put(`/website/faqs/${id}`, data),

  deleteFaq: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/faqs/${id}`),

  reorderFaqs: (ids: string[]): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.put('/website/faqs/reorder', { ids }),

  // --- Testimonials ---
  getTestimonials: (params?: { language?: string }): Promise<AxiosResponse<ApiResponse<TWebsiteTestimonial[]>>> =>
    accountApi.get('/website/testimonials', { params }),

  createTestimonial: (data: Partial<TWebsiteTestimonial>): Promise<AxiosResponse<ApiResponse<TWebsiteTestimonial>>> =>
    accountApi.post('/website/testimonials', data),

  updateTestimonial: (id: string, data: Partial<TWebsiteTestimonial>): Promise<AxiosResponse<ApiResponse<TWebsiteTestimonial>>> =>
    accountApi.put(`/website/testimonials/${id}`, data),

  deleteTestimonial: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/testimonials/${id}`),

  // --- Legal Pages ---
  getLegalPages: (): Promise<AxiosResponse<ApiResponse<TWebsiteLegalPage[]>>> =>
    accountApi.get('/website/legal'),

  upsertLegalPage: (data: Partial<TWebsiteLegalPage>): Promise<AxiosResponse<ApiResponse<TWebsiteLegalPage>>> =>
    accountApi.put('/website/legal', data),

  publishLegalPage: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteLegalPage>>> =>
    accountApi.post(`/website/legal/${id}/publish`),

  // --- Registration Leads ---
  getLeads: (params?: { status?: string; search?: string; page?: number; pageSize?: number }): Promise<AxiosResponse<PaginatedResponse<TRegistrationLead>>> =>
    accountApi.get('/website/leads', { params }),

  getLead: (id: string): Promise<AxiosResponse<ApiResponse<TRegistrationLead>>> =>
    accountApi.get(`/website/leads/${id}`),

  reviewLead: (id: string, data: { status: 'APPROVED' | 'REJECTED'; rejection_reason?: string }): Promise<AxiosResponse<ApiResponse<TRegistrationLead>>> =>
    accountApi.put(`/website/leads/${id}/review`, data),

  sendPaymentLink: (id: string, paymentLinkUrl: string): Promise<AxiosResponse<ApiResponse<TRegistrationLead>>> =>
    accountApi.post(`/website/leads/${id}/payment-link`, { payment_link_url: paymentLinkUrl }),

  markLeadPaid: (id: string): Promise<AxiosResponse<ApiResponse<TRegistrationLead>>> =>
    accountApi.post(`/website/leads/${id}/mark-paid`),

  createStudentFromLead: (id: string): Promise<AxiosResponse<ApiResponse<TRegistrationLead>>> =>
    accountApi.post(`/website/leads/${id}/create-student`),

  // --- Contact Submissions ---
  getContactSubmissions: (params?: { is_read?: string; branch_id?: string; page?: number; pageSize?: number }): Promise<AxiosResponse<PaginatedResponse<TContactFormSubmission>>> =>
    accountApi.get('/website/contact-submissions', { params }),

  markSubmissionRead: (id: string): Promise<AxiosResponse<ApiResponse<TContactFormSubmission>>> =>
    accountApi.put(`/website/contact-submissions/${id}/read`),

  // --- Settings ---
  getSettings: (): Promise<AxiosResponse<ApiResponse<TWebsiteSettings>>> =>
    accountApi.get('/website/settings'),

  updateSettings: (data: Partial<TWebsiteSettings>): Promise<AxiosResponse<ApiResponse<TWebsiteSettings>>> =>
    accountApi.put('/website/settings', data),
};
