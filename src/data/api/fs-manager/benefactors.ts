import {
  benefactorApi,
  Benefactor,
} from '@/data/api/helper/fahrschule/benefactor';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
export const fetchBenefactors = (): Promise<AxiosResponse<Benefactor[]>> => {
  return benefactorApi.getAll();
};

export const fetchBenefactor = (
  id: string
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApi.getOne(id);
};

export const createBenefactor = (
  data: any
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApi.create(data);
};

export const updateBenefactor = (
  data: any
): Promise<AxiosResponse<Benefactor>> => {
  return benefactorApi.update(data);
};

export const deleteBenefactor = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return benefactorApi.delete(id);
};
