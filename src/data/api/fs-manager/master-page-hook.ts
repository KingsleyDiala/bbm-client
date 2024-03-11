import { branchesData } from "@/data/fahrschule/branches-data";
import { classesData } from "@/data/fahrschule/classes-data";
// Types
import type { Branch } from "@/data/fahrschule/branches-data";
import type { ClassModel } from "@/data/fahrschule/classes-data";


// This is a hook that fetches data from the server and stores it in the store

// GET BRANCHES
export const fetchBranches = async () => {
  let data: Branch[] = [];
  let isLoading: boolean = false;
  let error: any;

  async function request() {
    isLoading = true;
    await branchesData
      .getAll()
      .then((response) => {
        data = response.data;
        isLoading = false;
        error = null;
      })
      .catch((error) => {
        data = [];  
        isLoading = false;
        error = error;
      });
  }
  await request();

  return { data, isLoading, error };
};

// GET CLASSES
export const fetchClasses = async () => {
  let data: ClassModel[] = [];
  let isLoading: boolean = false;
  let error: any;

  async function request() {
    isLoading = true;
    await classesData
      .getAll()
      .then((response) => {
        data = response.data;
        isLoading = false;
        error = null;
      })
      .catch((error) => {
        data = [];
        isLoading = false;
        error = error;
      });
  }
  await request();

  return { data, isLoading, error };
};