import { accountApi, AccountRole } from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { TAvailability, TInstructor, TStudent } from 'store/fs-manager/types';
import { TFile } from './fahrschule/upload';
import { authApiHelper } from './auth';

const api = accountApi;

// API Response wrapper types
interface ApiResponse<T> {
  data: T;
}

const userApiHelper = {
  getAll: async (params?: any): Promise<AxiosResponse<TUser[]>> => {
    return api.get(`/users`, params);
  },
  getOne: async (
    id: string,
    params?: any
  ): Promise<AxiosResponse<ApiResponse<TUser>>> => {
    return api.get(`/users/${id}`, params);
  },
  create: async (
    data: UserCreateInput
  ): Promise<AxiosResponse<ApiResponse<TUser>>> => {
    return api.post(`/users`, data);
  },
  update: async (
    id: string,
    data: Partial<UserCreateInput>
  ): Promise<AxiosResponse<ApiResponse<TUser>>> => {
    return api.patch(`/users/${id}`, data);
  },
  delete: async (ids: { ids: string | string[] }): Promise<AxiosResponse> => {
    const payload = Array.isArray(ids.ids)
      ? { ids: ids.ids }
      : { ids: [ids.ids] };
    return api.delete(`/users`, payload);
  },
  getStudents: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TUser[]>> => {
    return api.get(`/users/${id}/students`, params);
  },
  getInstructors: async (
    id: string,
    params?: Record<string, any>
  ): Promise<AxiosResponse<TUser[]>> => {
    return api.get(`/users/${id}/instructors`, params);
  },
  resetPassword: async (data: {
    current_password: string;
    new_password: string;
  }): Promise<AxiosResponse<any>> => {
    return authApiHelper.changePassword(
      data.current_password,
      data.new_password
    );
  },
};

export default userApiHelper;

export enum UserStatus {
  ACTIVE = 'AKTIV',
  PENDING = 'AUSSTEHEND',
  DEACTIVATED = 'DEAKTIVIERT',
}

// Base User type (without relations)
export interface TUser {
  id: string;
  first_name: string;
  last_name: string;
  middle_name: string | null;
  email: string | null;
  email_verified: Date | null;
  password: string | null;
  created_at: Date;
  deleted_at: Date | null;
  archived_at: Date | null;
  image_id: string | null;
  address: string | null;
  alt_email: string | null;
  alt_phone: string | null;
  bio: string | null;
  birthday: Date | null;
  country: string | null;
  phone: string | null;
  salutation: string | null;
  city: string | null;
  postcode: string | null;
  updated_at: Date | null;
  active_since: Date | null;
  status: UserStatus | null;
  temporary_password: string | null;
  availability: TAvailability[];
  instructors: TInstructor | null;
  students: TStudent | null;
  roles: AccountRole[];
  accounts: Account[];
  image: TFile | null;
}

// Partial types for different use cases
export type CreateUserInput = Omit<
  TUser,
  'id' | 'created_at' | 'updated_at' | 'deleted_at' | 'archived_at'
> & {
  first_name: string;
  last_name: string;
};

export type UpdateUserInput = Partial<
  Omit<TUser, 'id' | 'created_at' | 'updated_at' | 'deleted_at' | 'archived_at'>
>;

// Utility types
export type UserWithoutSensitiveData = Omit<
  TUser,
  'password' | 'temporary_password'
>;

export type UserSummary = Pick<
  TUser,
  'id' | 'first_name' | 'last_name' | 'email' | 'status'
>;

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
