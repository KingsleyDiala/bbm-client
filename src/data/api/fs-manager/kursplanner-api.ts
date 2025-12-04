import {
  ApiResponse,
  TChapter,
  trainingCourse,
  TTrainingCourse,
} from '@/data/api/helper/fahrschule/course';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<ApiResponse<TTrainingCourse[]>>> => {
  return trainingCourse.getAll();
};

const getOne = (
  id: string
): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
  return trainingCourse.getOne(id);
};

const create = (
  data: any
): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
  return trainingCourse.create(data);
};

const update = (
  id: string,
  data: any
): Promise<AxiosResponse<ApiResponse<TTrainingCourse>>> => {
  return trainingCourse.update(id, data);
};

const deleteCourse = (
  id: string | string[]
): Promise<AxiosResponse<ApiResponse<any>>> => {
  return trainingCourse.delete(id);
};

// functions fetches lesson chapter from the server
const getLessonChapters = (
  params?: any
): Promise<AxiosResponse<ApiResponse<TChapter[]>>> => {
  return trainingCourse.getLessonChapters(params);
};

const courseApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
  getLessonChapters,
};

export default courseApi;
