import { AxiosResponse } from 'axios';
import apiClient from '@/lib/api-client';
import { TBranch } from './branch';
import { TClass } from './class';
import { TPaymentMethod } from './payment-methods-data';
import { TTuv } from './tuv';
import { TTrainingCourse } from './course';
import { TInstructor } from 'store/fs-manager/types';
import { TBenefactor } from './benefactor';
import { TPriceList } from 'store/fs-manager/finsuite/price-list-store';

export interface StudentFormDependencies {
  branches: TBranch[];
  classes: TClass[];
  paymentMethods: TPaymentMethod[];
  tuvs: TTuv[];
  trainingCourses: TTrainingCourse[];
  instructors: TInstructor[];
  benefactors: TBenefactor[];
  priceLists: TPriceList[];
}

// API response wrapper
export interface StudentFormDependenciesResponse {
  data: StudentFormDependencies;
}

export const studentFormDependenciesHelper = {
  getAll: (): Promise<AxiosResponse<StudentFormDependenciesResponse>> => {
    return apiClient.get(`/fahrschule/students/form-dependencies`);
  },
};
