import {
  accountApi,
  RegisterData,
  LoginData,
  AuthResponse,
  AccountProfile,
  EntityType,
} from '@/utils/api-core';
import { AxiosResponse } from 'axios';
import axios from 'axios';

export const authApiHelper = {
  // Account registration
  register: async (
    data: RegisterData
  ): Promise<AxiosResponse<AuthResponse>> => {
    return accountApi.auth.register(data);
  },

  // Account login
  login: async (data: LoginData): Promise<AxiosResponse<AuthResponse>> => {
    return accountApi.auth.login(data);
  },

  // NextAuth-specific login method with proper headers and cookie extraction
  loginForNextAuth: async (
    data: LoginData
  ): Promise<{
    success: boolean;
    data: any;
    message?: string;
    accessToken: string;
    refreshToken: string;
  }> => {
    try {
      // Use the configured API URL or fallback to localhost:8000
      const baseURL = process.env.NEXT_PUBLIC_API_URL;

      const response = await axios.post(`${baseURL}/accounts/login`, data, {
        headers: {
          'Content-Type': 'application/json',
          'X-Device-ID': 'nextjs-client', // Required by your backend
        },
        withCredentials: true, // Important for HTTP-only cookies
      });

      // Extract tokens from cookies
      const setCookieHeader = response.headers['set-cookie'];
      let accessToken = '';
      let refreshToken = '';

      if (setCookieHeader) {
        setCookieHeader.forEach((cookie: string) => {
          if (cookie.includes('accessToken=')) {
            accessToken = cookie.split('accessToken=')[1]?.split(';')[0] || '';
          }
          if (cookie.includes('refreshToken=')) {
            refreshToken =
              cookie.split('refreshToken=')[1]?.split(';')[0] || '';
          }
        });
      }

      return {
        success: response.data.success,
        data: response.data.data,
        message: response.data.message,
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      // Re-throw with consistent error structure
      throw {
        response: error.response,
        message: error.message,
      };
    }
  },

  // NextAuth-specific logout method with proper headers
  logoutForNextAuth: async (): Promise<void> => {
    try {
      // Use the configured API URL or fallback to localhost:8000
      const baseURL =
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

      await axios.post(
        `${baseURL}/accounts/logout`,
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Device-ID': 'nextjs-client',
          },
          withCredentials: true,
        }
      );
    } catch (error: any) {
      // Re-throw for proper error handling
      throw error;
    }
  },

  // Logout from current device
  logout: async (): Promise<AxiosResponse<void>> => {
    return accountApi.auth.logout();
  },

  // Logout from all devices
  logoutAll: async (): Promise<AxiosResponse<void>> => {
    return accountApi.auth.logoutAll();
  },

  // Refresh access token
  refreshToken: async () => {
    return accountApi.auth.refreshToken();
  },

  // Get current account profile
  getProfile: async (): Promise<AxiosResponse<AccountProfile>> => {
    return accountApi.auth.profile();
  },

  // Update account profile
  updateProfile: async (
    data: Partial<AccountProfile>
  ): Promise<AxiosResponse<AccountProfile>> => {
    return accountApi.auth.updateProfile(data);
  },

  // Request password reset
  requestPasswordReset: async (email: string): Promise<AxiosResponse<void>> => {
    return accountApi.auth.requestPasswordReset(email);
  },

  // Confirm password reset with token
  confirmPasswordReset: async (
    token: string,
    newPassword: string
  ): Promise<AxiosResponse<void>> => {
    return accountApi.auth.confirmPasswordReset({
      token,
      new_password: newPassword,
    });
  },

  // Verify email address
  verifyEmail: async (token: string): Promise<AxiosResponse<void>> => {
    return accountApi.auth.verifyEmail(token);
  },

  // Get active sessions
  getSessions: async () => {
    return accountApi.auth.getSessions();
  },

  // Create account for entity (User, Student, Instructor)
  createEntityAccount: async (
    entityType: EntityType,
    entityId: string,
    email: string,
    password?: string
  ) => {
    return accountApi.auth.createEntityAccount({
      entity_type: entityType,
      entity_id: entityId,
      email,
      password,
    });
  },

  // Get account by entity
  getEntityAccount: async (entityType: EntityType, entityId: string) => {
    return accountApi.auth.getEntityAccount(entityType, entityId);
  },

  // Check API health
  checkHealth: async () => {
    return accountApi.get('/accounts/health');
  },
};

export default authApiHelper;

// Helper functions for working with permissions
export const hasPermission = (
  permissions: string[],
  requiredPermission: string
): boolean => {
  return permissions.includes(requiredPermission);
};

export const hasAnyPermission = (
  permissions: string[],
  requiredPermissions: string[]
): boolean => {
  return requiredPermissions.some((permission) =>
    permissions.includes(permission)
  );
};

export const hasAllPermissions = (
  permissions: string[],
  requiredPermissions: string[]
): boolean => {
  return requiredPermissions.every((permission) =>
    permissions.includes(permission)
  );
};

// Helper to extract permissions from account profile
export const extractPermissions = (account: AccountProfile): string[] => {
  return account.roles.flatMap((roleAssignment) =>
    roleAssignment.role.permissions.map(
      (permission) => permission.permission.name
    )
  );
};

// Helper to check if account has specific role
export const hasRole = (account: AccountProfile, roleName: string): boolean => {
  return account.roles.some(
    (roleAssignment) =>
      roleAssignment.role.name === roleName ||
      roleAssignment.role.german_name === roleName
  );
};

// Helper to get account entity data with type safety
export const getAccountEntity = <T = any>(
  account: AccountProfile
): T | null => {
  return account.entity || null;
};

// Helper to check if account can access resource based on entity type
export const canAccessEntityResource = (
  account: AccountProfile,
  resourceEntityType: EntityType,
  resourceEntityId?: string
): boolean => {
  // Super admin can access everything
  if (hasRole(account, 'SUPER_ADMIN')) return true;

  // Account can access their own entity
  if (
    account.entity_type === resourceEntityType &&
    account.entity_id === resourceEntityId
  ) {
    return true;
  }

  // Check for specific permissions based on entity type
  const permissions = extractPermissions(account);

  switch (resourceEntityType) {
    case 'USER':
      return hasAnyPermission(permissions, [
        'READ_USERS',
        'WRITE_USERS',
        'MANAGE_USERS',
      ]);
    case 'STUDENT':
      return hasAnyPermission(permissions, [
        'READ_USERS',
        'TEACH_LESSONS',
        'MANAGE_STUDENTS',
      ]);
    case 'INSTRUCTOR':
      return hasAnyPermission(permissions, [
        'READ_USERS',
        'MANAGE_INSTRUCTORS',
      ]);
    default:
      return false;
  }
};

// Types for account management
export interface AccountRegistrationData extends RegisterData {
  first_name?: string;
  last_name?: string;
  confirmPassword?: string;
}

export interface PasswordChangeData {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// Constants for permissions (matching backend)
export const PERMISSIONS = {
  // User Management
  READ_USERS: 'READ_USERS',
  WRITE_USERS: 'WRITE_USERS',
  DELETE_USERS: 'DELETE_USERS',
  MANAGE_USERS: 'MANAGE_USERS',

  // Role Management
  MANAGE_ROLES: 'MANAGE_ROLES',
  MANAGE_SYSTEM: 'MANAGE_SYSTEM',

  // Driving School Specific
  TEACH_LESSONS: 'TEACH_LESSONS',
  BOOK_LESSONS: 'BOOK_LESSONS',
  MANAGE_LESSONS: 'MANAGE_LESSONS',

  // Reporting
  READ_REPORTS: 'READ_REPORTS',
  WRITE_REPORTS: 'WRITE_REPORTS',
} as const;

// Constants for roles (matching backend)
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  INSTRUCTOR: 'INSTRUCTOR',
  STUDENT: 'STUDENT',
  USER: 'USER',
} as const;
