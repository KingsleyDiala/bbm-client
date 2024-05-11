import { ApiCore } from '@/utils/api-core';
import type { Student } from 'store/fs-manager/types';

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
  delete: async (id: string | string[]) => {
    const response = await api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/fahrschule/tuvs/delete`,
      { id: id }
    );
    return response;
  },
};

export type TuvModel = {
  id: string;
  name: string;
  street: string;
  city: string;
  postcode: string;
  description?: string | null;
  createdAt: string; // Assuming DateTime is represented as a string
  deletedAt?: string | null; // Assuming DateTime is represented as a string
  students: Student[];
  archivedAt?: string | null; // Assuming DateTime is represented as a string
};
