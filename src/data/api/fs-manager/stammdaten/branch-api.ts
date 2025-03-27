import { TBranch, branchesData } from '@/data/api/helper/fahrschule/branch';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TBranch[]>> => {
  return branchesData.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TBranch>> => {
  return branchesData.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TBranch>> => {
  return branchesData.create(data);
};

const update = (id: string, data: any): Promise<AxiosResponse<TBranch>> => {
  return branchesData.update(id, data);
};

const deleteCourse = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return branchesData.delete(id);
};

const branchApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default branchApi;
