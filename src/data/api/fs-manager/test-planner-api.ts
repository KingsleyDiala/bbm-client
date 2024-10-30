import { TTestPlannerStore as TestPlanType } from 'store/fs-manager/test-store';
import { testsPlanApiHelper } from '../helper/fahrschule/test-planner';
import { AxiosResponse } from 'axios';
import {
  CreateTestPlannerBody,
  DrivingTestPlanStatus,
} from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';

// functions fetches specific data from the server
const getAll = (): Promise<AxiosResponse<TestPlanType[]>> => {
  return testsPlanApiHelper.getAll();
};

const getOne = (id: string): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.getOne(id);
};

const create = (
  data: CreateTestPlannerBody
): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.create(data);
};

const update = (
  data: Partial<CreateTestPlannerBody> & {
    id: string;
    deleted_at?: string | null;
    status?: DrivingTestPlanStatus;
    archived_at?: string | null;
  }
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
