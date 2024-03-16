import { trainingCourse, TrainingCourseModel } from "@/data/fahrschule/course-data";
import { AxiosResponse } from "axios";


// functions fetches specific data from the server
export const fetchCourses = (): Promise<AxiosResponse<TrainingCourseModel[]>> => {
  return trainingCourse.getAll();
};

export const fetchCourse = (id: string): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.getOne(id);
};

export const createCourse = (data: any): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.create(data);
};

export const updateCourse = (data: any): Promise<AxiosResponse<TrainingCourseModel>> => {
  return trainingCourse.update(data);
};

export const deleteCourse = (id: string | string[]): Promise<AxiosResponse<any>> => {
  return trainingCourse.delete(id);
};