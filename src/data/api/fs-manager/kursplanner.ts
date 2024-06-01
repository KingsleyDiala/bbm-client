import {
  trainingCourse,
  TrainingCourseModel,
} from '@/data/api/helper/fahrschule/course';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<
  AxiosResponse<TrainingCourseModel[]>
> => {
  return trainingCourse.getAll();
};

const getOne = (
  id: string
): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.getOne(id);
};

const create = (
  data: any
): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.create(data);
};

const update = (
  data: any
): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.update(data);
};

const deleteCourse = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return trainingCourse.delete(id);
};

const courseApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default courseApi;