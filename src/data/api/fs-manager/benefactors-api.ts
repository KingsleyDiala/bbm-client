import {
  benefactorApi as benefactorApiInstance,
  TBenefactor,
} from '@/data/api/helper/fahrschule/benefactor';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TBenefactor[]>> => {
  return benefactorApiInstance.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TBenefactor>> => {
  return benefactorApiInstance.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TBenefactor>> => {
  return benefactorApiInstance.create(data);
};

const update = (data: any, id: string): Promise<AxiosResponse<TBenefactor>> => {
  return benefactorApiInstance.update(data, id);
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
