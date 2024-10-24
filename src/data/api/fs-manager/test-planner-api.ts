import { TTestPlannerStore as TestPlanType } from 'store/fs-manager/test-store';
import { testsPlanApiHelper } from '../helper/fahrschule/test-planner';
import { AxiosResponse } from 'axios';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TestPlanType[]>> => {
  return testsPlanApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.getOne(id);
};

const create = (data: any): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.create(data);
};

const update = (
  data: Partial<TestPlanType>
): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.update(data);
};

const deleteTestPlan = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return testsPlanApiHelper.delete(id);
};

// Object of functions to communicate with the server
const testsPlanApi = {
  getAll,
  getOne,
  create,
  update,
  deleteTestPlan,
};

export default testsPlanApi;
