import {
  ApiResponse,
  TTrainingCourse,
  trainingCourse,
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

const trainingCourseApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default trainingCourseApi;
