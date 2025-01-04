import { TTestPlan as TestPlanType } from 'store/fs-manager/test-store';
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

const getAvailablePlans = (
  params?: any
): Promise<AxiosResponse<TestPlanType[]>> => {
  return testsPlanApiHelper.getAvailablePlans(params);
};

const fetch = (
  id: string
): Promise<AxiosResponse<TestPlanType | TestPlanType[]>> => {
  return id ? testsPlanApiHelper.getOne(id) : testsPlanApiHelper.getAll();
};

const create = (
  data: CreateTestPlannerBody
): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.create(data);
};

const update = (
  id: string,
  data: Omit<
    Partial<CreateTestPlannerBody> & {
      deleted_at?: string | null;
      status?: DrivingTestPlanStatus;
      archived_at?: string | null;
    },
    'id'
  >
): Promise<AxiosResponse<TestPlanType>> => {
  return testsPlanApiHelper.update(id, data);
};

const deleteTestPlan = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return testsPlanApiHelper.delete(id);
};

// Object of functions to communicate with the server
const testsPlanApi = {
  getAll,
  fetch,
  create,
  update,
  deleteTestPlan,
  getAvailablePlans,
};

export default testsPlanApi;
