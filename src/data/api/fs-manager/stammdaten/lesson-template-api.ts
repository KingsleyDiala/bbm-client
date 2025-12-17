import {
  TLessonTemplate,
  lessonTemplate,
  CreateLessonTemplateInput,
} from '@/data/api/helper/fahrschule/lesson-template';
import { AxiosResponse } from 'axios';
import { ApiResponse } from '@/data/api/helper/fahrschule/course';

const getAll = (
  params?: any
): Promise<AxiosResponse<ApiResponse<TLessonTemplate[]>>> => {
  return lessonTemplate.getAll(params);
};

const getOne = (
  id: string
): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
  return lessonTemplate.getOne(id);
};

const create = (
  data: CreateLessonTemplateInput
): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
  return lessonTemplate.create(data);
};

const update = (
  id: string,
  data: Partial<CreateLessonTemplateInput>
): Promise<AxiosResponse<ApiResponse<TLessonTemplate>>> => {
  return lessonTemplate.update(id, data);
};

const deleteTemplate = (
  id: string
): Promise<AxiosResponse<ApiResponse<any>>> => {
  return lessonTemplate.delete(id);
};

const lessonTemplateApi = {
  getAll,
  getOne,
  create,
  update,
  deleteTemplate,
};

export default lessonTemplateApi;
