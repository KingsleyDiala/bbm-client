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
  salutation?: string | null;
  middle_name?: string | null;
  birthday?: string | null;
  place_of_birth?: string | null;
  address?: string | null;
  city?: string | null;
  postcode?: string | null;
  country?: string | null;
  class_id?: string | null;
  branch_id?: string | null;
  issue_type?: string | null;
  languages?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  guardian_email?: string | null;
  guardian_relationship?: string | null;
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

export type TWebsiteTeamMember = {
  id: string;
  name: string;
  role: string;
  section: 'ceo' | 'director' | 'admin';
  bio_de?: string | null;
  bio_en?: string | null;
  email?: string | null;
  phone?: string | null;
  image_id?: string | null;
  sort_order: number;
  is_active: boolean;
  image?: { id: string; url: string } | null;
};

export type TWebsiteSuccessStory = {
  id: string;
  quote: string;
  class_name?: string | null;
  rating?: number | null;
  image_id: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  image: { id: string; url: string };
};

export type TWebsiteTheoryCourse = {
  id: string;
  branch_id: string;
  branch: { id: string; name: string };
  class_category: string;
  days_of_week: number[];
  start_time: string;
  end_time: string;
  repeat_interval_weeks: number;
  cycle_start_date: string;
  cycle_start_topic: number;
  sessions_per_cycle: number;
  topics_per_session: number;
  instructor: string | null;
  is_active: boolean;
  created_at: string;
};

export type TWebsiteKompaktkurs = {
  id: string;
  branch_id: string;
  branch: { id: string; name: string };
  class_category: string;
  name: string;
  start_date: string;
  end_date: string;
  session1_start: string;
  session1_end: string;
  session2_start: string;
  session2_end: string;
  instructor: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
};

export type TWebsiteCarouselSlide = {
  id: string;
  language: string;
  title: string;
  subtitle: string | null;
  image_id: string;
  image: { id: string; url: string; original_name: string };
  sort_order: number;
  is_active: boolean;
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
  registration_phone?: string | null;
  registration_email?: string | null;
  billing_phone?: string | null;
  billing_email?: string | null;
  general_phone?: string | null;
  general_email?: string | null;
  office_hours_weekday?: string | null;
  office_hours_saturday?: string | null;
  office_hours_sunday?: string | null;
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
    accountApi.post('/website/content/upsert', data),

  publishContent: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock>>> =>
    accountApi.post(`/website/content/${id}/publish`),

  unpublishContent: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteContentBlock>>> =>
    accountApi.post(`/website/content/${id}/unpublish`),

  deleteContent: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/content/${id}`),

  // --- FAQs ---
  getFaqs: (params?: { language?: string; category?: string }): Promise<AxiosResponse<ApiResponse<TWebsiteFaq[]>>> =>
    accountApi.get('/website/faqs', params),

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
    accountApi.post('/website/legal', data),

  publishLegalPage: (id: string): Promise<AxiosResponse<ApiResponse<TWebsiteLegalPage>>> =>
    accountApi.post(`/website/legal/${id}/publish`),

  // --- Registration Leads ---
  getLeads: (params?: {
    status?: string;
    search?: string;
    branch_id?: string[];
    class_id?: string[];
    issue_type?: string[];
    created_at_from?: string;
    created_at_to?: string;
    has_documents?: string;
    page?: number;
    pageSize?: number;
  }): Promise<AxiosResponse<PaginatedResponse<TRegistrationLead>>> =>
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

  // --- Team Members ---
  getTeamMembers: (): Promise<AxiosResponse<ApiResponse<TWebsiteTeamMember[]>>> =>
    accountApi.get('/website/team-members'),

  createTeamMember: (data: Partial<TWebsiteTeamMember>): Promise<AxiosResponse<ApiResponse<TWebsiteTeamMember>>> =>
    accountApi.post('/website/team-members', data),

  updateTeamMember: (id: string, data: Partial<TWebsiteTeamMember>): Promise<AxiosResponse<ApiResponse<TWebsiteTeamMember>>> =>
    accountApi.put(`/website/team-members/${id}`, data),

  deleteTeamMember: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/team-members/${id}`),

  // --- Success Stories ---
  getSuccessStories: (): Promise<AxiosResponse<ApiResponse<TWebsiteSuccessStory[]>>> =>
    accountApi.get('/website/success-stories'),

  createSuccessStory: (data: Partial<TWebsiteSuccessStory>): Promise<AxiosResponse<ApiResponse<TWebsiteSuccessStory>>> =>
    accountApi.post('/website/success-stories', data),

  updateSuccessStory: (id: string, data: Partial<TWebsiteSuccessStory>): Promise<AxiosResponse<ApiResponse<TWebsiteSuccessStory>>> =>
    accountApi.put(`/website/success-stories/${id}`, data),

  deleteSuccessStory: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/success-stories/${id}`),

  // --- Theory Courses ---
  getTheoryCourses: (): Promise<AxiosResponse<ApiResponse<TWebsiteTheoryCourse[]>>> =>
    accountApi.get('/website/theory-courses'),

  createTheoryCourse: (data: Partial<TWebsiteTheoryCourse>): Promise<AxiosResponse<ApiResponse<TWebsiteTheoryCourse>>> =>
    accountApi.post('/website/theory-courses', data),

  updateTheoryCourse: (id: string, data: Partial<TWebsiteTheoryCourse>): Promise<AxiosResponse<ApiResponse<TWebsiteTheoryCourse>>> =>
    accountApi.put(`/website/theory-courses/${id}`, data),

  deleteTheoryCourse: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/theory-courses/${id}`),

  // --- Kompaktkurse ---
  getKompaktkurse: (): Promise<AxiosResponse<ApiResponse<TWebsiteKompaktkurs[]>>> =>
    accountApi.get('/website/kompaktkurse'),

  createKompaktkurs: (data: Partial<TWebsiteKompaktkurs>): Promise<AxiosResponse<ApiResponse<TWebsiteKompaktkurs>>> =>
    accountApi.post('/website/kompaktkurse', data),

  updateKompaktkurs: (id: string, data: Partial<TWebsiteKompaktkurs>): Promise<AxiosResponse<ApiResponse<TWebsiteKompaktkurs>>> =>
    accountApi.put(`/website/kompaktkurse/${id}`, data),

  deleteKompaktkurs: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/kompaktkurse/${id}`),

  // --- Carousel Slides ---
  getCarouselSlides: (language?: string): Promise<AxiosResponse<ApiResponse<TWebsiteCarouselSlide[]>>> =>
    accountApi.get(`/website/carousel-slides${language ? `?language=${language}` : ''}`),

  createCarouselSlide: (data: Partial<TWebsiteCarouselSlide>): Promise<AxiosResponse<ApiResponse<TWebsiteCarouselSlide>>> =>
    accountApi.post('/website/carousel-slides', data),

  updateCarouselSlide: (id: string, data: Partial<TWebsiteCarouselSlide>): Promise<AxiosResponse<ApiResponse<TWebsiteCarouselSlide>>> =>
    accountApi.put(`/website/carousel-slides/${id}`, data),

  deleteCarouselSlide: (id: string): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.delete(`/website/carousel-slides/${id}`),

  reorderCarouselSlides: (ids: string[]): Promise<AxiosResponse<ApiResponse<void>>> =>
    accountApi.put('/website/carousel-slides-reorder', { ids }),

  // --- Settings ---
  getSettings: (): Promise<AxiosResponse<ApiResponse<TWebsiteSettings>>> =>
    accountApi.get('/website/settings'),

  updateSettings: (data: Partial<TWebsiteSettings>): Promise<AxiosResponse<ApiResponse<TWebsiteSettings>>> =>
    accountApi.put('/website/settings', data),
};
