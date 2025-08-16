import { useSession } from 'next-auth/react';
import { useMemo } from 'react';
import { EntityType } from '@/utils/api-core';
import {
  hasPermission,
  hasRole,
  extractPermissions,
  PERMISSIONS,
  ROLES,
} from '@/data/api/helper/auth';

export function useAuth() {
  const { data: session, status } = useSession();

  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated' && !!session;
  const account = session?.user.account || null;
  const user = session?.user || null;
  const permissions = session?.user.permissions || [];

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
      manageUsers: () => hasPermission(permissions, PERMISSIONS.MANAGE_USERS),

      // Role management permissions
      manageRoles: () => hasPermission(permissions, PERMISSIONS.MANAGE_ROLES),
      manageSystem: () => hasPermission(permissions, PERMISSIONS.MANAGE_SYSTEM),

      // Driving school specific permissions
      teachLessons: () => hasPermission(permissions, PERMISSIONS.TEACH_LESSONS),
      bookLessons: () => hasPermission(permissions, PERMISSIONS.BOOK_LESSONS),
      manageLessons: () =>
        hasPermission(permissions, PERMISSIONS.MANAGE_LESSONS),

      // Reporting permissions
      readReports: () => hasPermission(permissions, PERMISSIONS.READ_REPORTS),
      writeReports: () => hasPermission(permissions, PERMISSIONS.WRITE_REPORTS),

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
              hasPermission(permissions, PERMISSIONS.WRITE_USERS) ||
              hasPermission(permissions, PERMISSIONS.MANAGE_USERS)
            );
          case 'STUDENT':
            return (
              hasPermission(permissions, PERMISSIONS.READ_USERS) ||
              hasPermission(permissions, PERMISSIONS.TEACH_LESSONS) ||
              hasPermission(permissions, PERMISSIONS.MANAGE_USERS)
            );
          case 'INSTRUCTOR':
            return (
              hasPermission(permissions, PERMISSIONS.READ_USERS) ||
              hasPermission(permissions, PERMISSIONS.MANAGE_USERS)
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
    status,

    // User and account data
    session,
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

    // Utility functions
    utils: {
      extractPermissions: () => (account ? extractPermissions(account) : []),
      getAllRoles: () => account?.roles?.map((r) => r.role) || [],
      getGermanRoles: () =>
        account?.roles?.map((r) => r.role.german_name) || [],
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
