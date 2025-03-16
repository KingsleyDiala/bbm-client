import { AxiosResponse } from 'axios';
import {
  TTrainingDetail,
  createTrainingDetailData,
  trainingDetailHelper,
} from '../../helper/fahrschule/finSuite/training-details';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TTrainingDetail[]>> => {
  return trainingDetailHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TTrainingDetail>> => {
  return trainingDetailHelper.getOne(id);
};

const create = (
  data: createTrainingDetailData
): Promise<AxiosResponse<TTrainingDetail | TTrainingDetail[]>> => {
  return trainingDetailHelper.create(data);
};

const update = (
  id: string,
  data: Partial<TTrainingDetail>
): Promise<AxiosResponse<TTrainingDetail>> => {
  return trainingDetailHelper.update(id, data);
};
trainingDetailHelper;

const deleteTrainingDetail = (
  id: string | string[]
): Promise<AxiosResponse<any>> => {
  return trainingDetailHelper.delete(id);
};

// Object of functions to communicate with the server
const trainingDetailApi = {
  getAll,
  getOne,
  create,
  update,
  deleteTrainingDetail,
};

export default trainingDetailApi;
