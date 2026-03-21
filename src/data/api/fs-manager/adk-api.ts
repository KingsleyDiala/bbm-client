import { accountApi } from '@/utils/api-core';
import apiClient from '@/lib/api-client';

// ============ Types ============

export type AdkStage =
  | 'BASIC'
  | 'INTERMEDIATE'
  | 'ADVANCED'
  | 'SPECIAL_DRIVES'
  | 'EXAM_PREPARATION'
  | 'BASIC_DRIVING_TASKS';

export type AdkTopicWithRatings = {
  id: string;
  stage: AdkStage;
  topicNumber: number;
  nameDe: string;
  nameEn: string | null;
  descriptionDe: string | null;
  descriptionEn: string | null;
  isOfficial: boolean;
  isGrundfahraufgabe: boolean;
  applicableClasses: string[];
};

export type AdkTopicProgress = AdkTopicWithRatings & {
  latestRating: number | null;
  averageRating: number | null;
  bestRating: number | null;
  timesPracticed: number;
  latestNote: string | null;
  notes: { note: string; date: string; instructorName: string }[];
};

export type AdkStageProgress = {
  stage: AdkStage;
  topics: AdkTopicProgress[];
  averageRating: number | null;
  completedTopics: number;
  totalTopics: number;
};

export type StudentAdkProgress = {
  stages: AdkStageProgress[];
  overallAverageRating: number | null;
  totalTopicsPracticed: number;
  totalTopics: number;
};

export type GrundfahraufgabenChecklist = {
  topics: AdkTopicProgress[];
  completedCount: number;
  totalCount: number;
  allPassed: boolean;
};

export type AdkCurriculumTopic = {
  id: string;
  stage: AdkStage;
  topic_number: number;
  name_de: string;
  name_en: string | null;
  description_de: string | null;
  description_en: string | null;
  is_official: boolean;
  is_grundfahraufgabe: boolean;
  applicable_classes: string[];
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type AppointmentRating = {
  id: string;
  topicId: string;
  topicNameDe: string;
  topicNameEn: string | null;
  stage: AdkStage;
  topicNumber: number;
  rating: number;
  note: string | null;
  isGrundfahraufgabe: boolean;
  createdAt: string;
};

export type AdkSettings = {
  adkEnabled: boolean;
  studentNotesVisible: boolean;
  promptAfterCompletion: boolean;
};

export type CreateCustomTopicPayload = {
  stage: AdkStage;
  topic_number?: number;
  name_de: string;
  name_en?: string;
  description_de?: string;
  description_en?: string;
  is_grundfahraufgabe?: boolean;
  applicable_classes?: string[];
};

export type CreateRatingsPayload = {
  student_id: string;
  class_id: string;
  ratings: {
    topic_id: string;
    rating: number;
    note?: string;
  }[];
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

// ============ API ============

const adkApi = {
  // ── Settings ──

  getSettings: async (): Promise<ApiResponse<AdkSettings>> => {
    const response = await accountApi.get('/fahrschule/adk/settings');
    return response.data as ApiResponse<AdkSettings>;
  },

  // ── Curriculum ──

  getCurriculum: async (
    classId?: string
  ): Promise<ApiResponse<Record<string, AdkTopicWithRatings[]>>> => {
    const params = classId ? { class_id: classId } : {};
    const response = await accountApi.get('/fahrschule/adk/curriculum', {
      params,
    });
    return response.data as ApiResponse<Record<string, AdkTopicWithRatings[]>>;
  },

  getTopic: async (
    topicId: string
  ): Promise<ApiResponse<AdkCurriculumTopic>> => {
    const response = await accountApi.get(
      `/fahrschule/adk/curriculum/${topicId}`
    );
    return response.data as ApiResponse<AdkCurriculumTopic>;
  },

  createCustomTopic: async (
    data: CreateCustomTopicPayload
  ): Promise<ApiResponse<AdkCurriculumTopic>> => {
    const response = await accountApi.post(
      '/fahrschule/adk/curriculum',
      data
    );
    return response.data as ApiResponse<AdkCurriculumTopic>;
  },

  updateCustomTopic: async (
    topicId: string,
    data: Partial<CreateCustomTopicPayload>
  ): Promise<ApiResponse<AdkCurriculumTopic>> => {
    const response = await accountApi.patch(
      `/fahrschule/adk/curriculum/${topicId}`,
      data
    );
    return response.data as ApiResponse<AdkCurriculumTopic>;
  },

  deleteCustomTopic: async (
    topicId: string
  ): Promise<ApiResponse<void>> => {
    const response = await accountApi.delete(
      `/fahrschule/adk/curriculum/${topicId}`
    );
    return response.data as ApiResponse<void>;
  },

  // ── Ratings ──

  createRatings: async (
    appointmentId: string,
    data: CreateRatingsPayload
  ): Promise<ApiResponse<{ count: number }>> => {
    const response = await accountApi.post(
      `/fahrschule/adk/appointments/${appointmentId}/ratings`,
      data
    );
    return response.data as ApiResponse<{ count: number }>;
  },

  getAppointmentRatings: async (
    appointmentId: string
  ): Promise<ApiResponse<AppointmentRating[]>> => {
    const response = await accountApi.get(
      `/fahrschule/adk/appointments/${appointmentId}/ratings`
    );
    return response.data as ApiResponse<AppointmentRating[]>;
  },

  updateRating: async (
    ratingId: string,
    data: { rating?: number; note?: string }
  ): Promise<ApiResponse<any>> => {
    const response = await accountApi.patch(
      `/fahrschule/adk/ratings/${ratingId}`,
      data
    );
    return response.data as ApiResponse<any>;
  },

  deleteRating: async (ratingId: string): Promise<ApiResponse<void>> => {
    const response = await accountApi.delete(
      `/fahrschule/adk/ratings/${ratingId}`
    );
    return response.data as ApiResponse<void>;
  },

  // ── Student Progress ──

  getStudentProgress: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<StudentAdkProgress>> => {
    const response = await accountApi.get(
      `/fahrschule/adk/students/${studentId}/progress`,
      { class_id: classId }
    );
    return response.data as ApiResponse<StudentAdkProgress>;
  },

  getGrundfahraufgaben: async (
    studentId: string,
    classId: string
  ): Promise<ApiResponse<GrundfahraufgabenChecklist>> => {
    const response = await accountApi.get(
      `/fahrschule/adk/students/${studentId}/grundfahraufgaben`,
      { class_id: classId }
    );
    return response.data as ApiResponse<GrundfahraufgabenChecklist>;
  },

  // ── PDF ──

  getAdkPdf: async (
    studentId: string,
    classId: string,
    branchId: string
  ): Promise<Blob> => {
    const response = await apiClient.get(
      `/fahrschule/adk/students/${studentId}/pdf`,
      {
        params: { class_id: classId, branch_id: branchId },
        responseType: 'blob',
      }
    );
    return response.data as Blob;
  },
};

export default adkApi;
