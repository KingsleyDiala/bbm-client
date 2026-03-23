import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TBranch } from './branch';
import { TLesson } from './lesson';

// API Response wrapper type
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  details?: any;
};

export const trainingCourse = {
  getAll: async (
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TTrainingCourse[]>>> => {
    const response = await accountApi.get('/fahrschule/courses', params);
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
    const response = await accountApi.get(`/fahrschule/courses/${id}`, params);
    return response;
  },
  create: async (
    data: any
  ): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
    const response = await accountApi.post(`/fahrschule/courses`, data);
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
    const response = await accountApi.patch(`/fahrschule/courses/${id}`, data);
    return response;
  },
  delete: async (
    ids: string | string[]
  ): Promise<AxiosResponse<ApiResponse<any>>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await accountApi.delete(`/fahrschule/courses`, payload);
    return response;
  },
  getLessonChapters: async (
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TChapter[]>>> => {
    const response = await accountApi.get(
      `/fahrschule/courses/chapters`,
      params
    );
    return response;
  },
};

export type TTrainingCourse = {
  id: string;
  name: string;
  description?: string;
  start_date: string;
  branch?: TBranch;
  branch_id: string;
  end_date: string;
  max_participants: number;
  overbooking: boolean;
  instructor?: TInstructor;
  instructor_id: string;
  status: string;
  bookable_online: boolean;
  created_at: string;
  deleted_at?: string | null;
  classes: TClass[];
  archived_at?: string | null;
  students: TStudent[];
  lessons: TLesson[];
};

export type ChapterType = 'GRUNDSTOFF' | 'ZUSATZSTOFF';

export interface TChapter {
  id: string;
  name: string;
  description?: string | null;
  type: ChapterType;
  topic_number?: number | null; // 1-12 for Grundstoff topics, null for Zusatzstoff
  classes: TClass[]; // Many-to-many: chapter can belong to multiple classes
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  lessons: TLesson[];
}

// Helper function to check if a chapter belongs to a specific class
export const chapterBelongsToClass = (
  chapter: TChapter,
  classId: string
): boolean => {
  return chapter.classes?.some((c) => c.id === classId) ?? false;
};

// Helper function to check if a chapter belongs to any of the given classes
export const chapterBelongsToAnyClass = (
  chapter: TChapter,
  classIds: string[]
): boolean => {
  return chapter.classes?.some((c) => classIds.includes(c.id)) ?? false;
};
