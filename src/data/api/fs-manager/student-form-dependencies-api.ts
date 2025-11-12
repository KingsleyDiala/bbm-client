import {
  studentFormDependenciesHelper,
  StudentFormDependenciesResponse,
} from '@/data/api/helper/fahrschule/student-form-dependencies';
import { AxiosResponse } from 'axios';

// Function to fetch all student form dependencies in a single API call
const getAll = (): Promise<AxiosResponse<StudentFormDependenciesResponse>> => {
  return studentFormDependenciesHelper.getAll();
};

const studentFormDependenciesApi = {
  getAll,
};

export default studentFormDependenciesApi;
