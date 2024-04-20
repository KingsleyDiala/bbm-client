import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export const studentsApi = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/student/?id=${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/${id}`,
      data
    );
    return response;
  },
  delete: async (id: string) => {
    const response = await api.delete(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/student/${id}`
    );
    return response;
  },
};

export interface Student {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string;
  gender: string;
  birthday: string;
  email: string;
  telephone: string;
  address: string;
  city: string;
  postcode: string;
  registered_at: string;
  location: string;
  class: string[];
  salutation: string;
  issue_type: string;
  course: string;
  price_list: string;
  language: string;
  citizenship: string;
  info: string;
  visual_aid: boolean;
  deleted_at: string | null;
  instructor_id: string;
  created_at: string;
  avatar: string;
  amount: number;
  status: string;
}
