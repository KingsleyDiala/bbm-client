import { useMemo } from 'react';
import { EntityType } from '@/utils/api-core';
import {
  hasPermission,
  hasRole,
  extractPermissions,
  PERMISSIONS,
  ROLES,
} from '@/data/api/helper/auth';
import { useAuth as useAuthContext } from '@/lib/auth-context';

export function useAuth() {
  const {
    user,
    loading,
    isAuthenticated,
    refreshPermissions,
    refreshTokens,
    refreshAuth,
  } = useAuthContext();

  const isLoading = loading;
  const account = user?.account || null;
  const permissions = user?.permissions || [];

  // Role checking helper functions
  const isSuperAdmin = useMemo(
    () => (account ? hasRole(account, ROLES.SUPER_ADMIN) : false),
    [account]
  );
  const isAdmin = useMemo(
    () => (account ? hasRole(account, ROLES.ADMIN) : false),
    [account]
  );
  const isManager = useMemo(
    () => (account ? hasRole(account, ROLES.MANAGER) : false),
    [account]
  );

  // Permission checking functions
  const can = useMemo(
    () => ({
      // Basic permission checks
      hasPermission: (permission: string) =>
        hasPermission(permissions, permission),

      // User management permissions
      readUsers: () => hasPermission(permissions, PERMISSIONS.READ_USERS),
      writeUsers: () => hasPermission(permissions, PERMISSIONS.WRITE_USERS),
      deleteUsers: () => hasPermission(permissions, PERMISSIONS.DELETE_USERS),
      manageRoles: () => hasPermission(permissions, PERMISSIONS.MANAGE_ROLES),

      // Student management permissions
      readStudents: () => hasPermission(permissions, PERMISSIONS.READ_STUDENTS),
      writeStudents: () =>
        hasPermission(permissions, PERMISSIONS.WRITE_STUDENTS),
      deleteStudents: () =>
        hasPermission(permissions, PERMISSIONS.DELETE_STUDENTS),

      // Instructor management permissions
      readInstructors: () =>
        hasPermission(permissions, PERMISSIONS.READ_INSTRUCTORS),
      writeInstructors: () =>
        hasPermission(permissions, PERMISSIONS.WRITE_INSTRUCTORS),
      deleteInstructors: () =>
        hasPermission(permissions, PERMISSIONS.DELETE_INSTRUCTORS),

      // Lesson management permissions
      teachLessons: () => hasPermission(permissions, PERMISSIONS.TEACH_LESSONS),
      bookLessons: () => hasPermission(permissions, PERMISSIONS.BOOK_LESSONS),
      cancelLessons: () =>
        hasPermission(permissions, PERMISSIONS.CANCEL_LESSONS),
      manageSchedule: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_SCHEDULE),

      // Document management permissions
      readDocuments: () =>
        hasPermission(permissions, PERMISSIONS.READ_DOCUMENTS),
      createDocuments: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_DOCUMENTS),
      signDocuments: () =>
        hasPermission(permissions, PERMISSIONS.SIGN_DOCUMENTS),
      manageTemplates: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_TEMPLATES),

      // Document template specific permissions
      createDocumentTemplate: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_DOCUMENT_TEMPLATE),
      readDocumentTemplate: () =>
        hasPermission(permissions, PERMISSIONS.READ_DOCUMENT_TEMPLATE),
      updateDocumentTemplate: () =>
        hasPermission(permissions, PERMISSIONS.UPDATE_DOCUMENT_TEMPLATE),
      deleteDocumentTemplate: () =>
        hasPermission(permissions, PERMISSIONS.DELETE_DOCUMENT_TEMPLATE),

      // Student document specific permissions
      createStudentDocument: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_STUDENT_DOCUMENT),
      readStudentDocument: () =>
        hasPermission(permissions, PERMISSIONS.READ_STUDENT_DOCUMENT),
      updateStudentDocument: () =>
        hasPermission(permissions, PERMISSIONS.UPDATE_STUDENT_DOCUMENT),

      // Financial management permissions
      readInvoices: () => hasPermission(permissions, PERMISSIONS.READ_INVOICES),
      createInvoices: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_INVOICES),
      managePayments: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_PAYMENTS),
      viewFinancialReports: () =>
        hasPermission(permissions, PERMISSIONS.VIEW_FINANCIAL_REPORTS),

      // Exam management permissions
      scheduleExams: () =>
        hasPermission(permissions, PERMISSIONS.SCHEDULE_EXAMS),
      manageExamResults: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_EXAM_RESULTS),

      // Vehicle management permissions
      readVehicles: () => hasPermission(permissions, PERMISSIONS.READ_VEHICLES),
      manageVehicles: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_VEHICLES),

      // Reporting permissions
      readReports: () => hasPermission(permissions, PERMISSIONS.READ_REPORTS),
      createReports: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_REPORTS),

      // System administration permissions
      manageSystem: () => hasPermission(permissions, PERMISSIONS.MANAGE_SYSTEM),
      manageBranches: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_BRANCHES),
      viewAuditLogs: () =>
        hasPermission(permissions, PERMISSIONS.VIEW_AUDIT_LOGS),

      // Legacy permissions (for backward compatibility)
      writeReports: () =>
        hasPermission(permissions, PERMISSIONS.CREATE_REPORTS),
      manageLessons: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_SCHEDULE),
      manageUsers: () => hasPermission(permissions, PERMISSIONS.WRITE_USERS),

      // Entity-specific access checks
      accessOwnData: () => !!account,
      accessEntityData: (entityType: EntityType, entityId?: string) => {
        if (!account) return false;

        // Super admin can access everything
        if (isSuperAdmin) return true;

        // Can access own entity data
        if (
          account.entity_type === entityType &&
          account.entity_id === entityId
        ) {
          return true;
        }

        // Check specific permissions based on entity type
        switch (entityType) {
          case 'USER':
            return (
              hasPermission(permissions, PERMISSIONS.READ_USERS) ||
              hasPermission(permissions, PERMISSIONS.WRITE_USERS)
            );
          case 'STUDENT':
            return (
              hasPermission(permissions, PERMISSIONS.READ_STUDENTS) ||
              hasPermission(permissions, PERMISSIONS.WRITE_STUDENTS) ||
              hasPermission(permissions, PERMISSIONS.TEACH_LESSONS)
            );
          case 'INSTRUCTOR':
            return (
              hasPermission(permissions, PERMISSIONS.READ_INSTRUCTORS) ||
              hasPermission(permissions, PERMISSIONS.WRITE_INSTRUCTORS)
            );
          default:
            return false;
        }
      },
    }),
    [permissions, account, isSuperAdmin]
  );

  // Role checking functions
  const isRole = useMemo(
    () => ({
      superAdmin: () => isSuperAdmin,
      admin: () => isAdmin,
      manager: () => isManager,
      instructor: () => (account ? hasRole(account, ROLES.INSTRUCTOR) : false),
      student: () => (account ? hasRole(account, ROLES.STUDENT) : false),
      user: () => (account ? hasRole(account, ROLES.USER) : false),

      // Helper to check if user has any admin role
      anyAdmin: () => isSuperAdmin || isAdmin || isManager,

      // Helper to check if user can teach
      canTeach: () =>
        account
          ? hasRole(account, ROLES.INSTRUCTOR) || isAdmin || isSuperAdmin
          : false,
    }),
    [account, isSuperAdmin, isAdmin, isManager]
  );

  // Entity information
  const entity = useMemo(
    () => ({
      type: account?.entity_type || null,
      id: account?.entity_id || null,
      data: account?.entity || null,
      isUser: account?.entity_type === 'USER',
      isStudent: account?.entity_type === 'STUDENT',
      isInstructor: account?.entity_type === 'INSTRUCTOR',
    }),
    [account]
  );

  // Account information
  const accountInfo = useMemo(
    () => ({
      id: account?.id || null,
      email: account?.email || null,
      isActive: account?.is_active || false,
      isEmailVerified: account?.email_verified || false,
      lastLoginAt: account?.last_login_at || null,
      createdAt: account?.created_at || null,
      provider: account?.provider || 'local',
    }),
    [account]
  );

  return {
    // Session status
    isLoading,
    isAuthenticated,

    // User and account data
    user,
    account,
    permissions,

    // Permission and role checking
    can,
    isRole,

    // Entity information
    entity,

    // Account information
    accountInfo,

    // Auth management functions
    refreshPermissions,
    refreshTokens,
    refreshAuth,

    // Utility functions
    utils: {
      extractPermissions: () => (account ? extractPermissions(account) : []),
      getAllRoles: () => account?.roles?.map((r: any) => r.role) || [],
      getGermanRoles: () =>
        account?.roles?.map((r: any) => r.role.german_name) || [],
    },
  };
}

// Hook for requiring authentication
export function useRequireAuth() {
  const auth = useAuth();

  if (!auth.isLoading && !auth.isAuthenticated) {
    throw new Error('Authentication required');
  }

  return auth;
}

// Hook for requiring specific permissions
export function useRequirePermission(permission: string) {
  const auth = useRequireAuth();

  if (!auth.can.hasPermission(permission)) {
    throw new Error(`Permission required: ${permission}`);
  }

  return auth;
}

// Hook for requiring specific role
export function useRequireRole(role: keyof typeof ROLES) {
  const auth = useRequireAuth();
  const roleChecker = auth.isRole[role as keyof typeof auth.isRole];

  if (typeof roleChecker === 'function' && !roleChecker()) {
    throw new Error(`Role required: ${role}`);
  }

  return auth;
}

export default useAuth;
