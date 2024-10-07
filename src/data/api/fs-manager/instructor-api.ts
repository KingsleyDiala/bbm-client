import { ModifiedTInstructor } from '@/app/(dashboard)/fs-manager/fahrlehrer/create-edit/components/form-default-values';
import instructorApiHelper from '../helper/fahrschule/instructor';
import { AxiosResponse } from 'axios';
import type { TInstructor } from 'store/fs-manager/types';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TInstructor[]>> => {
  return instructorApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.getOne(id);
};

const create = (
  data: Partial<ModifiedTInstructor>
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.create(data);
};

const update = (
  data: Partial<TInstructor & {vehicles: string[], classes: string[]}>
): Promise<AxiosResponse<TInstructor>> => {
  return instructorApiHelper.update(data);
};

const deleteInstructor = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return instructorApiHelper.delete(id);
};

// Object of functions to communicate with the server
const instructorApi = {
  getAll,
  getOne,
  create,
  update,
  deleteInstructor,
};

export default instructorApi;
