import { ModifiedTInstructor } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-default-values';
import instructorApiHelper from '../helper/fahrschule/instructor';
import { AxiosResponse } from 'axios';
import type { TInstructor } from 'store/fs-manager/types';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TInstructor[]>> => {
  return instructorApiHelper.getAll();
};

const fetch = (
  id?: string
): Promise<AxiosResponse<TInstructor | TInstructor[]>> => {
  return id ? instructorApiHelper.getOne(id) : instructorApiHelper.getAll();
};

const create = (
  data: Partial<ModifiedTInstructor>
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.create(data);
};

const update = (
  id: string,
  data: Partial<TInstructor & { vehicles: string[]; classes: string[] }>
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.update(id, data);
};

const deleteInstructor = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.delete(id);
};

// Object of functions to communicate with the server
const instructorApi = {
  getAll,
  fetch,
  create,
  update,
  deleteInstructor,
};

export default instructorApi;
