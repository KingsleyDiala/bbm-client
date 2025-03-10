import studentApiHelper from '../helper/fahrschule/students-data';
import { AxiosResponse } from 'axios';
import type { TInstructor, TStudent } from 'store/fs-manager/types';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TStudent[]>> => {
  return studentApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.create(data);
};

const update = (data: Partial<TStudent>): Promise<AxiosResponse<TStudent>> => {
  return studentApiHelper.update(data);
};

const deleteStudent = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return studentApiHelper.delete(id);
};

const getInstructors = (
  id: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TInstructor[]>> => {
  return studentApiHelper.getInstructors(id, params);
};

// Object of functions to communicate with the server
const studentApi = {
  getAll,
  getOne,
  create,
  update,
  deleteStudent,
  getInstructors,
};

export default studentApi;
