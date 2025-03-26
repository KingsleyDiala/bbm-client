import { AxiosResponse } from 'axios';
import {
  TTrainingHour,
  createTrainingHourData,
  trainingHourHelper,
} from '../../helper/fahrschule/finSuite/training-hours';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TTrainingHour[]>> => {
  return trainingHourHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TTrainingHour>> => {
  return trainingHourHelper.getOne(id);
};

const create = (
  data: createTrainingHourData
): Promise<AxiosResponse<TTrainingHour | TTrainingHour[]>> => {
  return trainingHourHelper.create(data);
};

const update = (
  id: string,
  data: Partial<TTrainingHour>
): Promise<AxiosResponse<TTrainingHour>> => {
  return trainingHourHelper.update(id, data);
};
trainingHourHelper;

const deleteTrainingHour = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return trainingHourHelper.delete(id);
};

// Object of functions to communicate with the server
const trainingHoursApi = {
  getAll,
  getOne,
  create,
  update,
  deleteTrainingHour,
};

export default trainingHoursApi;
