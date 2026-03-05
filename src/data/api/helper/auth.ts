import {
  accountApi,
  RegisterData,
  AuthResponse,
  httpClient,
} from '@/utils/api-core';
import { AxiosResponse } from 'axios';

/**
 * System Roles - Matches ba-server/src/constants/rbac.ts
 * These are the only valid roles in the BABM system.
 */
export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
  INSTRUCTOR: 'INSTRUCTOR',
  STUDENT: 'STUDENT',
  USER: 'USER',
} as const;

/**
 * Granular CRUD Permissions - Matches ba-server/src/constants/rbac.ts
 * Pattern: CREATE_X, READ_X, UPDATE_X, DELETE_X for CRUD operations
 * Pattern: MANAGE_X, SIGN_X, BOOK_X, etc. for action-based permissions
 */
export const PERMISSIONS = {
  // User Management (Granular CRUD)
  CREATE_USERS: 'CREATE_USERS',
  READ_USERS: 'READ_USERS',
  UPDATE_USERS: 'UPDATE_USERS',
  DELETE_USERS: 'DELETE_USERS',
  MANAGE_ROLES: 'MANAGE_ROLES',

  // Student Management (Granular CRUD)
  CREATE_STUDENTS: 'CREATE_STUDENTS',
  READ_STUDENTS: 'READ_STUDENTS',
  UPDATE_STUDENTS: 'UPDATE_STUDENTS',
  DELETE_STUDENTS: 'DELETE_STUDENTS',

  // Instructor Management (Granular CRUD)
  CREATE_INSTRUCTORS: 'CREATE_INSTRUCTORS',
  READ_INSTRUCTORS: 'READ_INSTRUCTORS',
  UPDATE_INSTRUCTORS: 'UPDATE_INSTRUCTORS',
  DELETE_INSTRUCTORS: 'DELETE_INSTRUCTORS',
  MANAGE_INSTRUCTOR_MOBILE_ACCESS: 'MANAGE_INSTRUCTOR_MOBILE_ACCESS',

  // Lesson Management (Action-based)
  TEACH_LESSONS: 'TEACH_LESSONS',
  BOOK_LESSONS: 'BOOK_LESSONS',
  CANCEL_LESSONS: 'CANCEL_LESSONS',
  MANAGE_SCHEDULE: 'MANAGE_SCHEDULE',
  MANAGE_BOOKINGS: 'MANAGE_BOOKINGS',

  // Document Management (Granular CRUD)
  CREATE_DOCUMENTS: 'CREATE_DOCUMENTS',
  READ_DOCUMENTS: 'READ_DOCUMENTS',
  UPDATE_DOCUMENTS: 'UPDATE_DOCUMENTS',
  DELETE_DOCUMENTS: 'DELETE_DOCUMENTS',
  SIGN_DOCUMENTS: 'SIGN_DOCUMENTS',

  // Document Template Management (Granular CRUD)
  CREATE_DOCUMENT_TEMPLATE: 'CREATE_DOCUMENT_TEMPLATE',
  READ_DOCUMENT_TEMPLATE: 'READ_DOCUMENT_TEMPLATE',
  UPDATE_DOCUMENT_TEMPLATE: 'UPDATE_DOCUMENT_TEMPLATE',
  DELETE_DOCUMENT_TEMPLATE: 'DELETE_DOCUMENT_TEMPLATE',

  // Student Document Management (Granular CRUD)
  CREATE_STUDENT_DOCUMENT: 'CREATE_STUDENT_DOCUMENT',
  READ_STUDENT_DOCUMENT: 'READ_STUDENT_DOCUMENT',
  UPDATE_STUDENT_DOCUMENT: 'UPDATE_STUDENT_DOCUMENT',
  DELETE_STUDENT_DOCUMENT: 'DELETE_STUDENT_DOCUMENT',

  // Invoices (Granular CRUD)
  CREATE_INVOICES: 'CREATE_INVOICES',
  READ_INVOICES: 'READ_INVOICES',
  UPDATE_INVOICES: 'UPDATE_INVOICES',
  DELETE_INVOICES: 'DELETE_INVOICES',
  MANAGE_PAYMENTS: 'MANAGE_PAYMENTS',

  // Financial Reports
  READ_FINANCIAL_REPORTS: 'READ_FINANCIAL_REPORTS',

  // Exam Management (Action-based)
  SCHEDULE_EXAMS: 'SCHEDULE_EXAMS',
  MANAGE_EXAM_RESULTS: 'MANAGE_EXAM_RESULTS',

  // Vehicle Management (Granular CRUD)
  CREATE_VEHICLES: 'CREATE_VEHICLES',
  READ_VEHICLES: 'READ_VEHICLES',
  UPDATE_VEHICLES: 'UPDATE_VEHICLES',
  DELETE_VEHICLES: 'DELETE_VEHICLES',

  // Reports (Granular CRUD)
  CREATE_REPORTS: 'CREATE_REPORTS',
  READ_REPORTS: 'READ_REPORTS',
  UPDATE_REPORTS: 'UPDATE_REPORTS',
  DELETE_REPORTS: 'DELETE_REPORTS',

  // Audit Logs
  READ_AUDIT_LOGS: 'READ_AUDIT_LOGS',

  // System Administration
  MANAGE_SYSTEM: 'MANAGE_SYSTEM',
  MANAGE_BRANCHES: 'MANAGE_BRANCHES',
  READ_BRANCHES: 'READ_BRANCHES',
  MANAGE_COMPANY_SETTINGS: 'MANAGE_COMPANY_SETTINGS',
  MANAGE_FAHRSCHULE: 'MANAGE_FAHRSCHULE',
  READ_FAHRSCHULE: 'READ_FAHRSCHULE',
  MANAGE_NOTIFICATIONS: 'MANAGE_NOTIFICATIONS',

  // Data Retention
  READ_RETENTION_CONFIGS: 'READ_RETENTION_CONFIGS',
  UPDATE_RETENTION_CONFIGS: 'UPDATE_RETENTION_CONFIGS',
  READ_RETENTION_LOGS: 'READ_RETENTION_LOGS',
  RUN_CLEANUP: 'RUN_CLEANUP',

  // Analytics
  READ_ANALYTICS: 'READ_ANALYTICS',
  READ_FINANCIAL_ANALYTICS: 'READ_FINANCIAL_ANALYTICS',
  READ_OWN_ANALYTICS: 'READ_OWN_ANALYTICS',

  // Contact Management (Granular CRUD)
  CREATE_CONTACTS: 'CREATE_CONTACTS',
  READ_CONTACTS: 'READ_CONTACTS',
  UPDATE_CONTACTS: 'UPDATE_CONTACTS',
  DELETE_CONTACTS: 'DELETE_CONTACTS',
  MANAGE_CONTACTS: 'MANAGE_CONTACTS',

  // Cost Estimate Management (Granular CRUD)
  CREATE_COST_ESTIMATE: 'CREATE_COST_ESTIMATE',
  READ_COST_ESTIMATE: 'READ_COST_ESTIMATE',
  UPDATE_COST_ESTIMATE: 'UPDATE_COST_ESTIMATE',
  DELETE_COST_ESTIMATE: 'DELETE_COST_ESTIMATE',

  // Leave Management
  APPROVE_LEAVE_REQUESTS: 'APPROVE_LEAVE_REQUESTS',
} as const;

// Types for external use
export type RoleType = (typeof ROLES)[keyof typeof ROLES];
export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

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

  // Set initial password (after email verification)
  setInitialPassword: async (
    token: string,
    password: string
  ): Promise<
    AxiosResponse<{
      message: string;
      data?: { entity_type?: string };
    }>
  > => {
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
