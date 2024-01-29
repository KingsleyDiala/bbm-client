import { branchesData } from "@/data/fahrschule/branches-data";
import { classesData } from "@/data/fahrschule/classes-data";
import { AxiosResponse } from "axios";


// GET BRANCHES AND STORE IN BRANCH STORE
export const useFetchBranches = () => {
  let data: any = [];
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
  request();

  return { data, isLoading, error };
};

// GET CLASSES AND STORE IN CLASS STORE
export const useFetchClasses = () => {
  let data: any;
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
  request();

  return { data, isLoading, error };
};