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

const update = (id: string, data: any): Promise<AxiosResponse<TClass>> => {
  return classesData.update(id, data);
};

const deleteClass = (ids: string[]): Promise<AxiosResponse<any>> => {
  return classesData.delete(ids);
};

const classApi = {
  getAll,
  getOne,
  create,
  update,
  deleteClass,
};

export default classApi;
