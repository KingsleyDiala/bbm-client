import { ApiCore } from '@/utils/api-core';
import type { AxiosResponse } from 'axios';
import type { TClass } from './class';
import { TInstructor, TStudent } from 'store/fs-manager/types';
import { TBranch } from './branch';

const api = new ApiCore();

export const trainingCourse = {
  getAll: async (params?: any): Promise<AxiosResponse<TTrainingCourse[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      params
    );
    return response;
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${id}`,
      params
    );
    return response;
  },
  create: async (data: any): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      data
    );
    return response;
  },
  update: async (
    id: string,
    data: any
  ): Promise<AxiosResponse<TTrainingCourse>> => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse<any>> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses`,
      payload
    );
    return response;
  },
  getLessonChapters: async (
    params?: any
  ): Promise<AxiosResponse<TChapter[]>> => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/courses/chapters`,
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

export interface TChapter {
  id: string;
  name: string;
  description?: string | null;
  class_id: string;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
  class: TClass;
  classes?: string;
  lessons: TLesson[];
}

export enum LessonStatus {
  GEPLANT = 'GEPLANT',
  ABGESCHLOSSEN = 'ABGESCHLOSSEN',
  VERPASST = 'VERPASST',
  ABGESAGT = 'ABGESAGT',
  VERSCHOBEN = 'VERSCHOBEN',
  ARCHIVIERT = 'ARCHIVIERT',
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
