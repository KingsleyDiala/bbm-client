import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export const InstructorData = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/instructors`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.API_URL}/fahrschule/instructors/instructor/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.post(
      `${process.env.API_URL}/fahrschule/instructors`,
      data
    );
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await api.patch(
      `${process.env.API_URL}/fahrschule/instructors/${id}`,
      data
    );
    return response;
  },
  delete: async (ids: string[]) => {
    const response = await api.delete(
      `${process.env.API_URL}/fahrschule/instructors/${ids}`
    );
    return response;
  },
};

export interface InstructorModel {
  id: string;
  firstName: string;
  lastName: string;
  middleName: string;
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
  issueType: string;
  course: string;
  priceList: string;
  language: string;
  citizenship: string;
  info: string;
  visualAid: boolean;
  deletedAt: string | null;
  instructorId: string;
  createdAt: string | null;
  avatar: string | null;
  amount: number;
  status: string;
}
