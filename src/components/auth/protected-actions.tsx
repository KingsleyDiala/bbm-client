'use client';

import React from 'react';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS, PermissionType } from '@/data/api/helper/auth';
import { Button, type ButtonProps } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import type { ActionIconProps } from 'rizzui';
import { Tooltip } from '@/components/ui/tooltip';
import { useTranslations } from 'next-intl';

/**
 * Entity-to-Permission Mapping
 * Maps entity types to their CRUD permissions for consistent permission checking.
 * Uses PERMISSIONS constants from auth.ts to ensure type safety.
 */
export const ENTITY_PERMISSIONS = {
  students: {
    create: PERMISSIONS.CREATE_STUDENTS,
    read: PERMISSIONS.READ_STUDENTS,
    update: PERMISSIONS.UPDATE_STUDENTS,
    delete: PERMISSIONS.DELETE_STUDENTS,
  },
  instructors: {
    create: PERMISSIONS.CREATE_INSTRUCTORS,
    read: PERMISSIONS.READ_INSTRUCTORS,
    update: PERMISSIONS.UPDATE_INSTRUCTORS,
    delete: PERMISSIONS.DELETE_INSTRUCTORS,
  },
  vehicles: {
    create: PERMISSIONS.CREATE_VEHICLES,
    read: PERMISSIONS.READ_VEHICLES,
    update: PERMISSIONS.UPDATE_VEHICLES,
    delete: PERMISSIONS.DELETE_VEHICLES,
  },
  invoices: {
    create: PERMISSIONS.CREATE_INVOICES,
    read: PERMISSIONS.READ_INVOICES,
    update: PERMISSIONS.UPDATE_INVOICES,
    delete: PERMISSIONS.DELETE_INVOICES,
  },
  documents: {
    create: PERMISSIONS.CREATE_DOCUMENTS,
    read: PERMISSIONS.READ_DOCUMENTS,
    update: PERMISSIONS.UPDATE_DOCUMENTS,
    delete: PERMISSIONS.DELETE_DOCUMENTS,
  },
  documentTemplates: {
    create: PERMISSIONS.CREATE_DOCUMENT_TEMPLATE,
    read: PERMISSIONS.READ_DOCUMENT_TEMPLATE,
    update: PERMISSIONS.UPDATE_DOCUMENT_TEMPLATE,
    delete: PERMISSIONS.DELETE_DOCUMENT_TEMPLATE,
  },
  studentDocuments: {
    create: PERMISSIONS.CREATE_STUDENT_DOCUMENT,
    read: PERMISSIONS.READ_STUDENT_DOCUMENT,
    update: PERMISSIONS.UPDATE_STUDENT_DOCUMENT,
    delete: PERMISSIONS.DELETE_STUDENT_DOCUMENT,
  },
  users: {
    create: PERMISSIONS.CREATE_USERS,
    read: PERMISSIONS.READ_USERS,
    update: PERMISSIONS.UPDATE_USERS,
    delete: PERMISSIONS.DELETE_USERS,
  },
  roles: {
    create: PERMISSIONS.MANAGE_ROLES,
    read: PERMISSIONS.MANAGE_ROLES,
    update: PERMISSIONS.MANAGE_ROLES,
    delete: PERMISSIONS.MANAGE_ROLES,
  },
  branches: {
    create: PERMISSIONS.MANAGE_BRANCHES,
    read: PERMISSIONS.MANAGE_BRANCHES,
    update: PERMISSIONS.MANAGE_BRANCHES,
    delete: PERMISSIONS.MANAGE_BRANCHES,
  },
  reports: {
    create: PERMISSIONS.CREATE_REPORTS,
    read: PERMISSIONS.READ_REPORTS,
    update: PERMISSIONS.UPDATE_REPORTS,
    delete: PERMISSIONS.DELETE_REPORTS,
  },
  exams: {
    create: PERMISSIONS.SCHEDULE_EXAMS,
    read: PERMISSIONS.SCHEDULE_EXAMS,
    update: PERMISSIONS.MANAGE_EXAM_RESULTS,
    delete: PERMISSIONS.SCHEDULE_EXAMS,
  },
  lessons: {
    create: PERMISSIONS.MANAGE_SCHEDULE,
    read: PERMISSIONS.MANAGE_SCHEDULE,
    update: PERMISSIONS.MANAGE_SCHEDULE,
    delete: PERMISSIONS.CANCEL_LESSONS,
  },
  companySettings: {
    create: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
    read: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
    update: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
    delete: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
  },
  // Fahrschule-specific entities (use MANAGE_FAHRSCHULE permission)
  classes: {
    create: PERMISSIONS.MANAGE_FAHRSCHULE,
    read: PERMISSIONS.READ_FAHRSCHULE,
    update: PERMISSIONS.MANAGE_FAHRSCHULE,
    delete: PERMISSIONS.MANAGE_FAHRSCHULE,
  },
  creditRules: {
    create: PERMISSIONS.MANAGE_FAHRSCHULE,
    read: PERMISSIONS.READ_FAHRSCHULE,
    update: PERMISSIONS.MANAGE_FAHRSCHULE,
    delete: PERMISSIONS.MANAGE_FAHRSCHULE,
  },
  // TÜV data uses vehicle permissions
  tuvs: {
    create: PERMISSIONS.UPDATE_VEHICLES,
    read: PERMISSIONS.READ_VEHICLES,
    update: PERMISSIONS.UPDATE_VEHICLES,
    delete: PERMISSIONS.UPDATE_VEHICLES,
  },
  // Payment methods use MANAGE_PAYMENTS permission
  paymentMethods: {
    create: PERMISSIONS.MANAGE_PAYMENTS,
    read: PERMISSIONS.MANAGE_PAYMENTS,
    update: PERMISSIONS.MANAGE_PAYMENTS,
    delete: PERMISSIONS.MANAGE_PAYMENTS,
  },
  // Contacts management
  contacts: {
    create: PERMISSIONS.CREATE_CONTACTS,
    read: PERMISSIONS.READ_CONTACTS,
    update: PERMISSIONS.UPDATE_CONTACTS,
    delete: PERMISSIONS.DELETE_CONTACTS,
  },
  // Coupons use MANAGE_PAYMENTS permission
  coupons: {
    create: PERMISSIONS.MANAGE_PAYMENTS,
    read: PERMISSIONS.MANAGE_PAYMENTS,
    update: PERMISSIONS.MANAGE_PAYMENTS,
    delete: PERMISSIONS.MANAGE_PAYMENTS,
  },
  // Reconciliation uses financial reports permission
  reconciliation: {
    create: PERMISSIONS.READ_FINANCIAL_REPORTS,
    read: PERMISSIONS.READ_FINANCIAL_REPORTS,
    update: PERMISSIONS.READ_FINANCIAL_REPORTS,
    delete: PERMISSIONS.READ_FINANCIAL_REPORTS,
  },
  // Cost estimates
  costEstimates: {
    create: PERMISSIONS.CREATE_COST_ESTIMATE,
    read: PERMISSIONS.READ_COST_ESTIMATE,
    update: PERMISSIONS.UPDATE_COST_ESTIMATE,
    delete: PERMISSIONS.DELETE_COST_ESTIMATE,
  },
} as const;

export type EntityType = keyof typeof ENTITY_PERMISSIONS;
export type ActionType = 'create' | 'read' | 'update' | 'delete';

/**
 * Get the required permission for an entity/action combination
 */
export function getEntityPermission(
  entity: EntityType,
  action: ActionType
): PermissionType | undefined {
  return ENTITY_PERMISSIONS[entity]?.[action];
}

// ============================================================================
// Protected Button Component
// ============================================================================

interface ProtectedButtonProps extends ButtonProps {
  /** Entity type for permission lookup */
  entity?: EntityType;
  /** Action type for permission lookup */
  action?: ActionType;
  /** Direct permission override (takes precedence over entity/action) */
  permission?: PermissionType;
  /** Hide button when user lacks permission (default: true) */
  hideWhenDisabled?: boolean;
  /** Show tooltip explaining lack of permission when disabled */
  showTooltip?: boolean;
}

/**
 * A Button that automatically checks permissions before rendering.
 *
 * Usage:
 * ```tsx
 * // Entity-based permission
 * <ProtectedButton entity="students" action="create">
 *   Create Student
 * </ProtectedButton>
 *
 * // Direct permission
 * <ProtectedButton permission="MANAGE_ROLES">
 *   Manage Roles
 * </ProtectedButton>
 * ```
 */
export function ProtectedButton({
  entity,
  action,
  permission,
  hideWhenDisabled = true,
  showTooltip = false,
  children,
  disabled,
  ...props
}: ProtectedButtonProps) {
  const { can } = useAuth();
  const t = useTranslations('common');

  // Determine the required permission
  const requiredPermission =
    permission ||
    (entity && action ? getEntityPermission(entity, action) : undefined);

  // Check if user has the required permission
  const hasPermission = requiredPermission
    ? can.hasPermission(requiredPermission)
    : true;

  // If no permission and hideWhenDisabled, don't render anything
  if (!hasPermission && hideWhenDisabled) {
    return null;
  }

  const button = (
    <Button {...props} disabled={!hasPermission || disabled}>
      {children}
    </Button>
  );

  // Optionally wrap with tooltip if showing disabled state
  if (!hasPermission && showTooltip) {
    return (
      <Tooltip content={() => t('noPermission')} placement="top">
        <span>{button}</span>
      </Tooltip>
    );
  }

  return button;
}

// ============================================================================
// Protected Action Icon Component
// ============================================================================

interface ProtectedActionIconProps extends Omit<ActionIconProps, 'children'> {
  /** Entity type for permission lookup */
  entity?: EntityType;
  /** Action type for permission lookup */
  action?: ActionType;
  /** Direct permission override (takes precedence over entity/action) */
  permission?: PermissionType;
  /** Hide icon when user lacks permission (default: true) */
  hideWhenDisabled?: boolean;
  /** Show tooltip explaining lack of permission when disabled */
  showTooltip?: boolean;
  /** Children to render inside the action icon */
  children: React.ReactNode;
}

/**
 * An ActionIcon that automatically checks permissions before rendering.
 *
 * Usage:
 * ```tsx
 * <ProtectedActionIcon entity="students" action="delete">
 *   <TrashIcon />
 * </ProtectedActionIcon>
 * ```
 */
export function ProtectedActionIcon({
  entity,
  action,
  permission,
  hideWhenDisabled = true,
  showTooltip = false,
  children,
  disabled,
  ...props
}: ProtectedActionIconProps) {
  const { can } = useAuth();
  const t = useTranslations('common');

  // Determine the required permission
  const requiredPermission =
    permission ||
    (entity && action ? getEntityPermission(entity, action) : undefined);

  // Check if user has the required permission
  const hasPermission = requiredPermission
    ? can.hasPermission(requiredPermission)
    : true;

  // If no permission and hideWhenDisabled, don't render anything
  if (!hasPermission && hideWhenDisabled) {
    return null;
  }

  const actionIcon = (
    <ActionIcon {...props} disabled={!hasPermission || disabled}>
      {children}
    </ActionIcon>
  );

  // Optionally wrap with tooltip if showing disabled state
  if (!hasPermission && showTooltip) {
    return (
      <Tooltip content={() => t('noPermission')} placement="top">
        <span>{actionIcon}</span>
      </Tooltip>
    );
  }

  return actionIcon;
}

// ============================================================================
// Permission Gate for Inline Content
// ============================================================================

interface PermissionGateInlineProps {
  /** Entity type for permission lookup */
  entity?: EntityType;
  /** Action type for permission lookup */
  action?: ActionType;
  /** Direct permission override */
  permission?: PermissionType;
  /** Content to render when user has permission */
  children: React.ReactNode;
  /** Optional fallback content when user lacks permission */
  fallback?: React.ReactNode;
}

/**
 * Inline permission gate for conditionally rendering content.
 *
 * Usage:
 * ```tsx
 * <PermissionGateInline entity="students" action="update">
 *   <EditButton onClick={handleEdit} />
 * </PermissionGateInline>
 * ```
 */
export function PermissionGateInline({
  entity,
  action,
  permission,
  children,
  fallback = null,
}: PermissionGateInlineProps) {
  const { can } = useAuth();

  // Determine the required permission
  const requiredPermission =
    permission ||
    (entity && action ? getEntityPermission(entity, action) : undefined);

  // Check if user has the required permission
  const hasPermission = requiredPermission
    ? can.hasPermission(requiredPermission)
    : true;

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
