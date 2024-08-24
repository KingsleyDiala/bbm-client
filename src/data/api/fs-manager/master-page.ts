import { branchesData } from '@/data/api/helper/fahrschule/branch';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { paymentMethodApiHelper } from '../helper/fahrschule/payment-methods-data';

// Types
import type { TBranch } from '@/data/api/helper/fahrschule/branch';
import type { TClass } from '@/data/api/helper/fahrschule/class';
import type { TPaymentMethod } from '../helper/fahrschule/payment-methods-data';

import { AxiosResponse } from 'axios';

// These are functions that fetches specific data from the server

// GET BRANCHES
export const fetchBranches = (): Promise<AxiosResponse<TBranch[]>> => {
  return branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = (): Promise<AxiosResponse<TClass[]>> => {
  return classesData.getAll();
};

// GET Payment Methods
export const fetchPaymentMethods = (): Promise<
  AxiosResponse<TPaymentMethod[]>
> => {
  return paymentMethodApiHelper.getAll();
};
