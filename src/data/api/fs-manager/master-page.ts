import { branchesData } from "@/data/fahrschule/branches-data";
import { classesData } from "@/data/fahrschule/classes-data";
// Types
import type { Branch } from "@/data/fahrschule/branches-data";
import type { ClassModel } from "@/data/fahrschule/classes-data";
import { AxiosResponse } from "axios";

// These are functions that fetches specific data from the server

// GET BRANCHES
export const fetchBranches = (): Promise<AxiosResponse<Branch[]>> => {
    return branchesData.getAll();
};

// GET CLASSES
export const fetchClasses = (): Promise<AxiosResponse<ClassModel[]>> => {
  return classesData.getAll();
};