import {
  accountApi,
  RegisterData,
  AuthResponse,
  httpClient,
} from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import { ROLES } from '@/config/constants';
import { PERMISSIONS } from '@/data/users-data';

// Extended roles and permissions for the application
const EXTENDED_ROLES = {
  ...ROLES,
  SUPER_ADMIN: 'Super Administrator',
  ADMIN: 'Administrator', // Alias for Administrator
  MANAGER: 'Manager', // Alias for Manager
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
  USER: 'User',
} as const;

const EXTENDED_PERMISSIONS = {
  ...PERMISSIONS,
  READ_USERS: 'read_users',
  WRITE_USERS: 'write_users',
  DELETE_USERS: 'delete_users',
  MANAGE_USERS: 'manage_users',
  MANAGE_ROLES: 'manage_roles',
  MANAGE_SYSTEM: 'manage_system',
  TEACH_LESSONS: 'teach_lessons',
  BOOK_LESSONS: 'book_lessons',
  MANAGE_LESSONS: 'manage_lessons',
  READ_REPORTS: 'read_reports',
  WRITE_REPORTS: 'write_reports',
} as const;

// Re-export extended constants for backward compatibility
export { EXTENDED_ROLES as ROLES, EXTENDED_PERMISSIONS as PERMISSIONS };

// Utility functions for permission and role checking
export const hasPermission = (
  userPermissions: string[],
  requiredPermission: string
): boolean => {
  return userPermissions.includes(requiredPermission);
};

export const hasRole = (account: any, requiredRole: string): boolean => {
  if (!account?.roles) return false;

  return account.roles.some((roleObj: any) => {
    const roleName = roleObj.role?.name || roleObj.role?.german_name;
    return roleName === requiredRole;
  });
};

export const extractPermissions = (account: any): string[] => {
  if (!account?.roles) return [];

  const permissions: string[] = [];
  account.roles.forEach((roleObj: any) => {
    if (roleObj.role?.permissions) {
      roleObj.role.permissions.forEach((permObj: any) => {
        if (permObj.permission?.name) {
          permissions.push(permObj.permission.name);
        }
      });
    }
  });

  return Array.from(new Set(permissions)); // Remove duplicates
};

// Separate function with proper overloads
async function confirmPasswordReset(
  token: string,
  newPassword: string
): Promise<AxiosResponse<void>>;
async function confirmPasswordReset(data: {
  token: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AxiosResponse<void>>;
async function confirmPasswordReset(
  tokenOrData:
    | string
    | { token: string; newPassword: string; confirmPassword: string },
  newPassword?: string
): Promise<AxiosResponse<void>> {
  let apiData;

  if (typeof tokenOrData === 'string') {
    // Legacy signature: confirmPasswordReset(token, password)
    apiData = {
      token: tokenOrData,
      new_password: newPassword!,
    };
  } else {
    // New object signature: confirmPasswordReset({ token, newPassword, confirmPassword })
    apiData = {
      token: tokenOrData.token,
      new_password: tokenOrData.newPassword,
    };
  }

  return httpClient.auth.confirmPasswordReset(apiData);
}

// Separate function with proper overloads for changePassword
async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<AxiosResponse<any>>;
async function changePassword(data: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AxiosResponse<any>>;
async function changePassword(
  dataOrCurrentPassword:
    | { currentPassword: string; newPassword: string; confirmPassword: string }
    | string,
  newPassword?: string
): Promise<AxiosResponse<any>> {
  let apiData;

  if (typeof dataOrCurrentPassword === 'string') {
    // Legacy signature: changePassword(currentPassword, newPassword)
    apiData = {
      currentPassword: dataOrCurrentPassword,
      newPassword: newPassword!,
      confirmPassword: newPassword!, // Use same as newPassword for legacy calls
    };
  } else {
    // New object signature: changePassword({ currentPassword, newPassword, confirmPassword })
    apiData = dataOrCurrentPassword;
  }

  return accountApi.post('/accounts/change-password', apiData);
}

export const authApiHelper = {
  // Register account
  register: async (
    data: RegisterData
  ): Promise<AxiosResponse<AuthResponse>> => {
    return httpClient.auth.register(data);
  },

  // Change password - reference to overloaded function
  changePassword,

  // Request password reset
  requestPasswordReset: async (email: string): Promise<AxiosResponse<void>> => {
    return httpClient.auth.requestPasswordReset(email);
  },

  // Confirm password reset - reference to overloaded function
  confirmPasswordReset,

  // Verify email
  verifyEmail: async (token: string): Promise<AxiosResponse<void>> => {
    return httpClient.auth.verifyEmail(token);
  },
};

export default authApiHelper;
