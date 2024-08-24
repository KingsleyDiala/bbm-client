import { TTuv, tuvsData } from '@/data/api/helper/fahrschule/tuv';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TTuv[]>> => {
  return tuvsData.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TTuv>> => {
  return tuvsData.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TTuv>> => {
  return tuvsData.create(data);
};

const update = (data: any): Promise<AxiosResponse<TTuv>> => {
  return tuvsData.update(data);
};

const deleteCourse = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return tuvsData.delete(id);
};

const tuvApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default tuvApi;
