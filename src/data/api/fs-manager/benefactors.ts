import {
  benefactorApi as benefactorApiInstance,
  Benefactor,
} from '@/data/api/helper/fahrschule/benefactor';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<Benefactor[]>> => {
  return benefactorApiInstance.getAll();
};

const getOne = (
  id: string
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApiInstance.getOne(id);
};

const create = (
  data: any
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApiInstance.create(data);
};

const update = (
  data: any
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApiInstance.update(data);
};

const deleteBenefactor = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return benefactorApiInstance.delete(id);
};

const benefactorApi = {
  getAll,
  getOne,
  create,
  update,
  deleteBenefactor,
};

export default benefactorApi;