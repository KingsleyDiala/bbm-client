import { TClass, classesData } from '@/data/api/helper/fahrschule/class';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TClass[]>> => {
  return classesData.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TClass>> => {
  return classesData.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TClass>> => {
  return classesData.create(data);
};

const update = (data: any): Promise<AxiosResponse<TClass>> => {
  return classesData.update(data);
};

const deleteCourse = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return classesData.delete(id);
};

const classApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default classApi;
