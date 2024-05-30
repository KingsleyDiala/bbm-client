import studentApiHelper from '../helper/fahrschule/students-data';
import { AxiosResponse } from 'axios';
import type { Student } from 'store/fs-manager/types';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<Student[]>> => {
  return studentApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<Student>> => {
  return studentApiHelper.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<Student>> => {
  return studentApiHelper.create(data);
};

const update = (
  data: Partial<Student>
): Promise<AxiosResponse<Student>> => {
  return studentApiHelper.update(data);
};

const deleteStudent = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return studentApiHelper.delete(id);
};

// Object of functions to communicate with the server
const studentApi = {
  getAll,
  getOne,
  create,
  update,
  deleteStudent,
};

export default studentApi;
