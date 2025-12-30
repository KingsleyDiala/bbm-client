import { ApiResponse } from '@/data/api/helper/fahrschule/course';
import { lesson, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { AxiosResponse } from 'axios';

// Functions fetch specific data from the server
const getAll = (): Promise<AxiosResponse<ApiResponse<TLesson[]>>> => {
  return lesson.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
  return lesson.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
  return lesson.create(data);
};

const update = (
  id: string,
  data: any
): Promise<AxiosResponse<ApiResponse<TLesson>>> => {
  return lesson.update(id, data);
};

const deleteLesson = (
  ids: string | string[]
): Promise<AxiosResponse<ApiResponse<any>>> => {
  return lesson.delete(ids);
};

const lessonApi = {
  getAll,
  getOne,
  create,
  update,
  deleteLesson,
};

export default lessonApi;
