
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
export const fetchBranches = async (): Promise<AxiosResponse<Branch[]>> => {
  return await branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = async (): Promise<AxiosResponse<ClassModel[]>> => {
  return await classesData.getAll();
};

// Get Payment Methods
export const fetchPaymentMethods = async (): Promise<AxiosResponse<PaymentMethodModel[]>> => {
  return await paymentMethodsData.getAll();
};

// Get TUVs
export const fetchTuvs = async (): Promise<AxiosResponse<TuvModel[]>> => {
  return await tuvsData.getAll();
};

// Get Training Course
export const fetchTrainingCourse = async (): Promise<AxiosResponse<TrainingCourseModel[]>> => {
  return await trainingCourse.getAll();
};