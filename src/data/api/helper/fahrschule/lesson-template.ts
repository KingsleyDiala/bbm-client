import { accountApi } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TInstructor } from 'store/fs-manager/types';
import { ApiResponse, TChapter } from './course';

export const lessonTemplate = {
  getAll: async (
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TLessonTemplate[]>>> => {
    const response = await accountApi.get(
      `/fahrschule/lesson-templates`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
    const response = await accountApi.get(
      `/fahrschule/lesson-templates/${id}`,
      params
    );
    return response;
  },
  create: async (
    data: CreateLessonTemplateInput
  ): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
    const response = await accountApi.post(
      `/fahrschule/lesson-templates`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: Partial<CreateLessonTemplateInput>
  ): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
    const response = await accountApi.patch(
      `/fahrschule/lesson-templates/${id}`,
      data
    );
    return response;
  },
  delete: async (id: string): Promise<AxiosResponse<ApiResponse<any>>> => {
    const response = await accountApi.delete(
      `/fahrschule/lesson-templates/${id}`
    );
    return response;
  },
};

export interface TLessonTemplate {
  id: string;
  name: string;
  description?: string | null;
  duration_minutes: number;
  chapter_ids: string[];
  chapters: TChapter[];
  instructor_id?: string | null;
  instructor?: TInstructor;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface CreateLessonTemplateInput {
  name: string;
  description?: string;
  duration_minutes: number;
  chapter_ids?: string[];
  instructor_id?: string;
}
