import { branchesData } from '@/data/api/helper/fahrschule/branch';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { paymentMethodApiHelper } from '../helper/fahrschule/payment-methods-data';

// Types
import type { TBranch } from '@/data/api/helper/fahrschule/branch';
import type { ClassModel } from '@/data/api/helper/fahrschule/class';
import type { PaymentMethod } from '../helper/fahrschule/payment-methods-data';

import { AxiosResponse } from 'axios';

// These are functions that fetches specific data from the server

// GET BRANCHES
export const fetchBranches = (): Promise<AxiosResponse<TBranch[]>> => {
  return branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = (): Promise<AxiosResponse<ClassModel[]>> => {
  return classesData.getAll();
};

// GET Payment Methods
export const fetchPaymentMethods = (): Promise<
  AxiosResponse<PaymentMethod[]>
> => {
  return paymentMethodApiHelper.getAll();
};
