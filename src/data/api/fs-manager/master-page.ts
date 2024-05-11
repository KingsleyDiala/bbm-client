import { branchesData } from '@/data/api/helper/fahrschule/branch';
import { classesData } from '@/data/api/helper/fahrschule/class';
import { paymentMethodsData } from '@/data/api/helper/fahrschule/payment-data';

// Types
import type { Branch } from '@/data/api/helper/fahrschule/branch';
import type { ClassModel } from '@/data/api/helper/fahrschule/class';
import type { PaymentMethodModel } from '@/data/api/helper/fahrschule/payment-data';

import { AxiosResponse } from 'axios';

// These are functions that fetches specific data from the server

// GET BRANCHES
export const fetchBranches = (): Promise<AxiosResponse<Branch[]>> => {
  return branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = (): Promise<AxiosResponse<ClassModel[]>> => {
  return classesData.getAll();
};

// GET Payment Methods
export const fetchPaymentMethods = (): Promise<
  AxiosResponse<PaymentMethodModel[]>
> => {
  return paymentMethodsData.getAll();
};
