
// This file contains the functions that fetch the data from the server
import { branchesData } from "@/data/fahrschule/branches-data";
import { classesData } from "@/data/fahrschule/classes-data";
import { paymentMethodsData } from '@/data/fahrschule/payment-methods-data';
import { tuvsData } from "@/data/fahrschule/tuv-data";
import { trainingCourse } from "@/data/fahrschule/course-data";


// Types
import type { Branch } from "@/data/fahrschule/branches-data";
import type { ClassModel } from "@/data/fahrschule/classes-data";
import type { PaymentMethodModel } from '@/data/fahrschule/payment-methods-data';
import type { TuvModel } from "@/data/fahrschule/tuv-data";
import type { TrainingCourseModel } from "@/data/fahrschule/course-data";
import { AxiosResponse } from "axios";


// This is a hook that fetches data from the server and stores it in the store

// GET BRANCHES
export const fetchBranches = async () => {
  const response = await branchesData.getAll();
  const data: Branch[] = response.data;
  return data;
};

// GET CLASSES
export const fetchClasses = async (): Promise<AxiosResponse<ClassModel[]>> => {
  const response = await classesData.getAll();
  return response;
};

// Get Payment Methods
export const fetchPaymentMethods = async () => {
  const response = await paymentMethodsData.getAll();
  const data: PaymentMethodModel[] = response.data;
  return data;
};

// Get TUVs
export const fetchTuvs = async () => {
  const response = await tuvsData.getAll();
  const data: TuvModel[] = response.data;
  return data;
};

// Get Training Course
export const fetchTrainingCourse = async () => {
  const response = await trainingCourse.getAll();
  const data: TrainingCourseModel[] = response.data;
  return data;
};