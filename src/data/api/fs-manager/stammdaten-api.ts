// This file contains the functions that fetch the data from the server
import { branchesData } from '@/data/api/helper/fahrschule/branch';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { paymentMethodApiHelper } from '../helper/fahrschule/payment-methods-data';
import { tuvsData } from '@/data/api/helper/fahrschule/tuv';
import { trainingCourse } from '@/data/api/helper/fahrschule/course';

// Types
import type { TBranch } from '@/data/api/helper/fahrschule/branch';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TPaymentMethod } from '../helper/fahrschule/payment-methods-data';
import type { TTuv } from '@/data/api/helper/fahrschule/tuv';
import type {
  ApiResponse,
  TTrainingCourse,
} from '@/data/api/helper/fahrschule/course';
import { AxiosResponse } from 'axios';

// This is a hook that fetches data from the server and stores it in the store

// GET BRANCHES
export const fetchBranches = async (): Promise<AxiosResponse<TBranch[]>> => {
  return await branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = async (): Promise<AxiosResponse<TClass[]>> => {
  return await classesData.getAll();
};

// Get Payment Methods
export const fetchPaymentMethods = async (): Promise<
  AxiosResponse<TPaymentMethod[]>
> => {
  return await paymentMethodApiHelper.getAll();
};

// Get TUVs
export const fetchTuvs = async (): Promise<AxiosResponse<TTuv[]>> => {
  return await tuvsData.getAll();
};

// Get Training Course
export const fetchTrainingCourse = async (): Promise<
  AxiosResponse<ApiResponse<TTrainingCourse[]>>
> => {
  return await trainingCourse.getAll();
};
