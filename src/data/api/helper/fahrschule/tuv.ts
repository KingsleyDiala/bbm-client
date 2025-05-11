import { ApiCore } from '@/utils/api-core';

const api = new ApiCore();

export const tuvsData = {
  getAll: async (params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tuvs`,
      params
    );
    return response;
  },
  getOne: async (id: string, params?: any) => {
    const response = await api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/students/tuv/${id}`,
      params
    );
    return response;
  },
  create: async (data: any) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tuvs`,
      data
    );
    return response;
  },
  update: async (data: any) => {
    const response = await api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tuvs/tuv`,
      data
    );
    return response;
  },
  delete: async (ids: string | string[]) => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tuvs/delete`,
      payload
    );
    return response;
  },
};

export type TTuv = {
  id: string;
  name: string;
  address: string;
  city: string;
  postcode: string;
  description?: string | null;
  created_at: string; // Assuming DateTime is represented as a string
  deleted_at?: string | null; // Assuming DateTime is represented as a string
  archived_at?: string | null; // Assuming DateTime is represented as a string
  is_active: boolean;
  country: string;
};
