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
  delete: async (ids: { ids: string | string[] }): Promise<AxiosResponse> => {
    const payload = Array.isArray(ids) ? { ids } : { ids: [ids] };
    return api.delete(`${process.env.NEXT_PUBLIC_API_URL}/users`, payload);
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
  resetPassword: async (data: {
    current_password: string;
    new_password: string;
  }): Promise<AxiosResponse<TUser>> => {
    return api.create(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`,
      data
    );
  },
};

export default userApiHelper;

export type TUser = {
  first_name: string;
  last_name: string;
  middle_name: string | null;
  email: string | null;
  alt_email: string | null;
  email_verified: string | null;
  phone: string | null;
  active_since?: string;
  status?: UserStatus;
  alt_phone: string | null;
  birthday: string | null;
  country: string | null;
  salutation: string | null;
  bio: string | null;
  postcode: string | null;
  city: string | null;
  address: string | null;
  id: string;
  created_at: string;
  deleted_at: string | null;
  archived_at: string | null;
  accounts: Account[];
  sessions: Session[];
  audit_logs: [];
  temporary_password?: string;
  availability: TAvailability[];
  roles: [];
  image_id: string | null;
  image: TImage | null;
  verificationTokens: VerificationToken[];
  students: TStudent[];
  instructors: TInstructor[];
};

export enum UserStatus {
  ACTIVE = 'AKTIV',
  PENDING = 'AUSSTEHEND',
  DEACTIVATED = 'DEAKTIVIERT',
}

export type UserCreateInput = {
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  password?: string;
  image?: string;
  email_verified?: string | null;
  created_at?: string | null;
  deleted_at?: string | null;
  archived_at?: string | null;
  roles?: string[];
  students?: string[];
  instructors?: string[];
  accounts?: {
    provider: string;
    provider_account_id: string;
    access_token?: string;
  }[];
  verification_tokens?: {
    identifier: string;
    token: string;
    expires: string;
  }[];
};

export type Account = {
  id: string;
  user_id: string;
  type: string;
  provider: string;
  provider_account_id: string;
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
  user_id: string;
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
