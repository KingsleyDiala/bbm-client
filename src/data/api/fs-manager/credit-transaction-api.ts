import {
  CreateCreditTransactionType,
  TCreditTransaction,
  creditTransactionApiHelper,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { AxiosResponse } from 'axios';

const getAll = (): Promise<AxiosResponse<TCreditTransaction[]>> => {
  return creditTransactionApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TCreditTransaction>> => {
  return creditTransactionApiHelper.getOne(id);
};

const create = (
  data: CreateCreditTransactionType
): Promise<AxiosResponse<TCreditTransaction>> => {
  return creditTransactionApiHelper.create(data);
};

const update = (
  id: string,
  data: any
): Promise<AxiosResponse<TCreditTransaction>> => {
  return creditTransactionApiHelper.update(id, data);
};

const deleteTransaction = (
  ids: string | string[]
): Promise<AxiosResponse<any>> => {
  return creditTransactionApiHelper.delete(ids);
};

const creditTransactionApi = {
  getAll,
  getOne,
  create,
  update,
  deleteTransaction,
};

export default creditTransactionApi;
