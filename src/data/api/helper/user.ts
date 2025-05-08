import { ApiCore } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TImage } from './fahrschule/upload';
import { TAvailability, TInstructor, TStudent } from 'store/fs-manager/types';

const api = new ApiCore();

const userApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TUser[]>> => {
    return api.get(`${process.env.NEXT_PUBLIC_API_URL}/users`, params);
  },
  getOne: async (id: string, params?: any): Promise<AxiosResponse<TUser>> => {
    return api.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, params);
  },
  create: async (data: UserCreateInput): Promise<AxiosResponse<TUser>> => {
    return api.create(`${process.env.NEXT_PUBLIC_API_URL}/users`, data);
  },
  update: async (
    id: string,
    data: Partial<UserCreateInput>
  ): Promise<AxiosResponse<TUser>> => {
    return api.updatePatch(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}`,
      data
    );
  },
  delete: async (ids: string | string[]): Promise<AxiosResponse> => {
    return api.create(`${process.env.NEXT_PUBLIC_API_URL}/users`, ids);
  },
  getStudents: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TUser[]>> => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}/students`,
      params
    );
  },
  getInstructors: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TUser[]>> => {
    return api.get(
      `${process.env.NEXT_PUBLIC_API_URL}/users/${id}/instructors`,
      params
    );
  },
};

export default userApiHelper;

export type TUser = {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  email: string | null;
  emailVerified: Date | null;
  password: string | null;
  created_at: Date;
  deleted_at: Date | null;
  archived_at: Date | null;
  accounts: Account[];
  sessions: Session[];
  audit_logs: [];
  availability: TAvailability[];
  roles: [];
  image_id: string | null;
  image: TImage | null;
  verificationTokens: VerificationToken[];
  students: TStudent[];
  instructors: TInstructor[];
};

export type UserCreateInput = {
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  password?: string;
  image?: string;
  emailVerified?: string | null;
  created_at?: string | null;
  deleted_at?: string | null;
  archived_at?: string | null;
  roles?: string[];
  students?: string[];
  instructors?: string[];
  accounts?: {
    provider: string;
    providerAccountId: string;
    access_token?: string;
  }[];
  verificationTokens?: { identifier: string; token: string; expires: string }[];
};

export type Account = {
  id: string;
  userId: string;
  type: string;
  provider: string;
  providerAccountId: string;
  refresh_token: string | null;
  access_token: string | null;
  expires_at: number | null;
  token_type: string | null;
  scope: string | null;
  id_token: string | null;
  session_state: string | null;
  created_at: Date;
  deleted_at: Date | null;
  archived_at: Date | null;
  user: TUser;
};

export type Session = {
  id: string;
  sessionToken: string;
  userId: string;
  expires: Date;
  created_at: Date;
  deleted_at: Date | null;
  archived_at: Date | null;
  user: TUser;
};

export type VerificationToken = {
  id: string;
  identifier: string;
  token: string;
  expires: Date;
  created_at: Date;
  deleted_at: Date | null;
  archived_at: Date | null;
  user_id: string;
  user: TUser;
};
