import { lesson, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { AxiosResponse } from 'axios';

// Functions fetch specific data from the server
const getAll = (): Promise<AxiosResponse<TLesson[]>> => {
  return lesson.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TLesson>> => {
  return lesson.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TLesson>> => {
  return lesson.create(data);
};

const update = (id: string, data: any): Promise<AxiosResponse<TLesson>> => {
  return lesson.update(id, data);
};

const deleteLesson = (ids: string | string[]): Promise<AxiosResponse<any>> => {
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
