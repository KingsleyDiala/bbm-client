import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TChapter, TTrainingCourse } from './course';

const api = new ApiCore();

export const lesson = {
  getAll: async (params?: any): Promise<AxiosResponse<TLesson[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/lessons`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TLesson>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/lessons/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TLesson>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/lessons`,
      data
    );
    return response;
  },
  update: async (id: string, data: any): Promise<AxiosResponse<TLesson>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/lessons/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/lessons`,
      payload
    );
    return response;
  },
};

export interface TLesson {
  id: string;
  training_course_id: string;
  description?: string | null;
  start: string;
  end: string;
  prev_start?: string;
  prev_end?: string;
  instructor_id: string;
  chapters: TChapter[];
  status: LessonStatus;
  instructor: TInstructor;
  training_course: TTrainingCourse;
  attendances: TLessonAttendance[];
  students: TStudent[];
  created_at: string;
  deleted_at?: string | null;
  archived_at?: string | null;
  updated_at: string;
}

export interface TLessonAttendance {
  id: string;
  lesson_id: string;
  student_id: string;
  status: LessonStatus;
  signature?: string | null;
  signed_at?: Date | null;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  lesson: TLesson;
  student: TStudent;
}

export enum LessonStatus {
  GEPLANT = 'GEPLANT',
  ABGESCHLOSSEN = 'ABGESCHLOSSEN',
  VERPASST = 'VERPASST',
  ABGESAGT = 'ABGESAGT',
  VERSCHOBEN = 'VERSCHOBEN',
  ARCHIVIERT = 'ARCHIVIERT',
}
