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
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  INSTRUCTOR: 'INSTRUCTOR',
  STUDENT: 'STUDENT',
  USER: 'USER',
} as const;

const EXTENDED_PERMISSIONS = {
  ...PERMISSIONS,
  // User Management
  READ_USERS: 'READ_USERS',
  WRITE_USERS: 'WRITE_USERS',
  DELETE_USERS: 'DELETE_USERS',
  MANAGE_ROLES: 'MANAGE_ROLES',

  // Student Management
  READ_STUDENTS: 'READ_STUDENTS',
  WRITE_STUDENTS: 'WRITE_STUDENTS',
  DELETE_STUDENTS: 'DELETE_STUDENTS',

  // Instructor Management
  READ_INSTRUCTORS: 'READ_INSTRUCTORS',
  WRITE_INSTRUCTORS: 'WRITE_INSTRUCTORS',
  DELETE_INSTRUCTORS: 'DELETE_INSTRUCTORS',

  // Lesson Management
  TEACH_LESSONS: 'TEACH_LESSONS',
  BOOK_LESSONS: 'BOOK_LESSONS',
  CANCEL_LESSONS: 'CANCEL_LESSONS',
  MANAGE_SCHEDULE: 'MANAGE_SCHEDULE',

  // Document Management
  READ_DOCUMENTS: 'READ_DOCUMENTS',
  CREATE_DOCUMENTS: 'CREATE_DOCUMENTS',
  SIGN_DOCUMENTS: 'SIGN_DOCUMENTS',
  MANAGE_TEMPLATES: 'MANAGE_TEMPLATES',

  // Document Template Management (Specific permissions)
  CREATE_DOCUMENT_TEMPLATE: 'CREATE_DOCUMENT_TEMPLATE',
  READ_DOCUMENT_TEMPLATE: 'READ_DOCUMENT_TEMPLATE',
  UPDATE_DOCUMENT_TEMPLATE: 'UPDATE_DOCUMENT_TEMPLATE',
  DELETE_DOCUMENT_TEMPLATE: 'DELETE_DOCUMENT_TEMPLATE',

  // Student Document Management (Specific permissions)
  CREATE_STUDENT_DOCUMENT: 'CREATE_STUDENT_DOCUMENT',
  READ_STUDENT_DOCUMENT: 'READ_STUDENT_DOCUMENT',
  UPDATE_STUDENT_DOCUMENT: 'UPDATE_STUDENT_DOCUMENT',

  // Financial Management
  READ_INVOICES: 'READ_INVOICES',
  CREATE_INVOICES: 'CREATE_INVOICES',
  MANAGE_PAYMENTS: 'MANAGE_PAYMENTS',
  VIEW_FINANCIAL_REPORTS: 'VIEW_FINANCIAL_REPORTS',

  // Exam Management
  SCHEDULE_EXAMS: 'SCHEDULE_EXAMS',
  MANAGE_EXAM_RESULTS: 'MANAGE_EXAM_RESULTS',

  // Vehicle Management
  READ_VEHICLES: 'READ_VEHICLES',
  MANAGE_VEHICLES: 'MANAGE_VEHICLES',

  // Reports & Analytics
  READ_REPORTS: 'READ_REPORTS',
  CREATE_REPORTS: 'CREATE_REPORTS',

  // System Administration
  MANAGE_SYSTEM: 'MANAGE_SYSTEM',
  MANAGE_BRANCHES: 'MANAGE_BRANCHES',
  VIEW_AUDIT_LOGS: 'VIEW_AUDIT_LOGS',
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

  return account.roles.some((roleItem: any) => {
    // Handle simple string array format: ["SUPER_ADMIN", "ADMIN"]
    if (typeof roleItem === 'string') {
      return (
        roleItem === requiredRole ||
        roleItem.toUpperCase() === requiredRole.toUpperCase()
      );
    }
    // Handle object format: [{ role: { name: "SUPER_ADMIN" } }]
    const roleName = roleItem.role?.name || roleItem.role?.german_name;
    return (
      roleName === requiredRole ||
      roleName?.toUpperCase() === requiredRole.toUpperCase()
    );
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

  // Student-specific endpoints (for onboarding flow)
  // Verify student email and trigger set-password email
  verifyStudentEmail: async (
    token: string
  ): Promise<AxiosResponse<{ message: string }>> => {
    return httpClient.auth.verifyStudentEmail(token);
  },

  // Set initial password for student (after email verification)
  setInitialPassword: async (
    token: string,
    password: string
  ): Promise<AxiosResponse<{ message: string }>> => {
    return httpClient.auth.setInitialPassword(token, password);
  },

  // Resend verification email for student
  resendStudentVerification: async (
    email: string
  ): Promise<AxiosResponse<{ message: string }>> => {
    return httpClient.auth.resendStudentVerification(email);
  },
};

export default authApiHelper;
