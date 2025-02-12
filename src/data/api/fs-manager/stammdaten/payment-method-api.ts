import {
  TPaymentMethod,
  paymentMethodApiHelper,
} from '@/data/api/helper/fahrschule/payment-methods-data';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TPaymentMethod[]>> => {
  return paymentMethodApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TPaymentMethod>> => {
  return paymentMethodApiHelper.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TPaymentMethod>> => {
  return paymentMethodApiHelper.create(data);
};

const update = (
  id: string,
  data: any
): Promise<AxiosResponse<TPaymentMethod>> => {
  return paymentMethodApiHelper.update(id, data);
};

const deleteCourse = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return paymentMethodApiHelper.delete(id);
};

const paymentMethodApi = {
  getAll,
  getOne,
  create,
  update,
  deleteCourse,
};

export default paymentMethodApi;
