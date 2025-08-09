import React from 'react';
import useAuth from './use-auth';
import { ROLES } from '@/data/api/helper/auth';

// Higher-order component for protecting routes
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    requireAuth?: boolean;
    requiredPermission?: string;
    requiredRole?: keyof typeof ROLES;
    fallback?: React.ComponentType;
  }
) {
  const ProtectedComponent = (props: P) => {
    const auth = useAuth();
    const {
      requireAuth = true,
      requiredPermission,
      requiredRole,
      fallback: Fallback,
    } = options || {};

    // Show loading state
    if (auth.isLoading) {
      return Fallback ? <Fallback /> : <div>Lädt...</div>;
    }

    // Check authentication
    if (requireAuth && !auth.isAuthenticated) {
      return Fallback ? <Fallback /> : <div>Zugang verweigert</div>;
    }

    // Check permission
    if (requiredPermission && !auth.can.hasPermission(requiredPermission)) {
      return Fallback ? <Fallback /> : <div>Erlaubnis verweigert</div>;
    }

    // Check role
    if (requiredRole) {
      const roleChecker = auth.isRole[requiredRole as keyof typeof auth.isRole];
      if (typeof roleChecker === 'function' && !roleChecker()) {
        return Fallback ? <Fallback /> : <div>Rolle erforderlich</div>;
      }
    }

    return <Component {...props} />;
  };

  ProtectedComponent.displayName = `withAuth(${
    Component.displayName || Component.name
  })`;

  return ProtectedComponent;
}

// Permission gate component
interface PermissionGateProps {
  children: React.ReactNode;
  permission?: string;
  role?: keyof typeof ROLES;
  fallback?: React.ReactNode;
  requireAuth?: boolean;
}

export function PermissionGate({
  children,
  permission,
  role,
  fallback = null,
  requireAuth = true,
}: PermissionGateProps) {
  const auth = useAuth();

  // Show loading state
  if (auth.isLoading) {
    return <div>Lädt...</div>;
  }

  // Check authentication
  if (requireAuth && !auth.isAuthenticated) {
    return <>{fallback}</>;
  }

  // Check permission
  if (permission && !auth.can.hasPermission(permission)) {
    return <>{fallback}</>;
  }

  // Check role
  if (role) {
    const roleChecker = auth.isRole[role as keyof typeof auth.isRole];
    if (typeof roleChecker === 'function' && !roleChecker()) {
      return <>{fallback}</>;
    }
  }

  return <>{children}</>;
}

// Role-based component wrapper
interface RoleBasedProps {
  children: React.ReactNode;
  allowedRoles: (keyof typeof ROLES)[];
  fallback?: React.ReactNode;
}

export function RoleBased({
  children,
  allowedRoles,
  fallback = null,
}: RoleBasedProps) {
  const auth = useAuth();

  if (auth.isLoading) {
    return <div>Lädt...</div>;
  }

  if (!auth.isAuthenticated) {
    return <>{fallback}</>;
  }

  const hasAllowedRole = allowedRoles.some((role) => {
    const roleChecker = auth.isRole[role as keyof typeof auth.isRole];
    return typeof roleChecker === 'function' && roleChecker();
  });

  if (!hasAllowedRole) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Entity-based access component
interface EntityAccessProps {
  children: React.ReactNode;
  entityType: 'USER' | 'STUDENT' | 'INSTRUCTOR';
  entityId?: string;
  fallback?: React.ReactNode;
}

export function EntityAccess({
  children,
  entityType,
  entityId,
  fallback = null,
}: EntityAccessProps) {
  const auth = useAuth();

  if (auth.isLoading) {
    return <div>Lädt...</div>;
  }

  if (!auth.isAuthenticated) {
    return <>{fallback}</>;
  }

  if (!auth.can.accessEntityData(entityType, entityId)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
