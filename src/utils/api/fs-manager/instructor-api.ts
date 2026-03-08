import { ApiCore } from '@/utils/api-core';

const api = ApiCore;

// Note: ApiCore already has baseURL configured via apiClient
// Browser uses /api/proxy, server uses NEXT_PUBLIC_API_URL - just use paths
export const InstructorData = {
  getAll: async (params?: any) => {
    const response = await api.get(`/fahrschule/instructors`, params);
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `/fahrschule/instructors/instructor/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.post(`/fahrschule/instructors`, data);
    return response;
  },
  update: async (id: string, data: any) => {
    const response = await api.patch(`/fahrschule/instructors/${id}`, data);
    return response;
  },
  delete: async (ids: string[]) => {
    const response = await api.delete(`/fahrschule/instructors/${ids}`);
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
  languages: string[];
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
