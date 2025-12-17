import { AxiosResponse } from 'axios';

import userApiHelper, { TUser, UserCreateInput } from '../helper/user';

// API Response wrapper
interface ApiResponse<T> {
  data: T;
}

// Functions to fetch data from the server
const getAll = (): Promise<AxiosResponse<TUser[]>> => {
  return userApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<ApiResponse<TUser>>> => {
  return userApiHelper.getOne(id);
};

const create = (
  data: UserCreateInput
): Promise<AxiosResponse<ApiResponse<TUser>>> => {
  return userApiHelper.create(data);
};

const update = (
  id: string,
  data: Partial<UserCreateInput>
): Promise<AxiosResponse<ApiResponse<TUser>>> => {
  return userApiHelper.update(id, data);
};

const deleteUser = (id: { ids: string | string[] }): Promise<AxiosResponse> => {
  return userApiHelper.delete(id);
};

const getStudents = (
  id: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TUser[]>> => {
  return userApiHelper.getStudents(id, params);
};

const getInstructors = (
  id: string,
  params?: Record<string, any>
): Promise<AxiosResponse<TUser[]>> => {
  return userApiHelper.getInstructors(id, params);
};

const resetPassword = (data: {
  current_password: string;
  new_password: string;
}): Promise<AxiosResponse<ApiResponse<TUser>>> => {
  return userApiHelper.resetPassword(data);
};

// Object of functions to communicate with the server
const userApi = {
  getAll,
  getOne,
  create,
  update,
  deleteUser,
  getStudents,
  getInstructors,
  resetPassword,
};

export default userApi;
