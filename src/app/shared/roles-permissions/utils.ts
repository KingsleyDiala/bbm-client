import { ROLES, PERMISSIONS } from '@/data/api/helper/auth';

/**
 * User statuses for filtering and display
 */
export const STATUSES = {
  Pending: 'Pending',
  Active: 'Active',
  Deactivated: 'Deactivated',
} as const;

export const statuses = Object.values(STATUSES).map((status) => ({
  name: status,
  value: status,
}));

/**
 * All granular CRUD permissions from the system
 * Used for permission selection UI (e.g., role permission assignment)
 */
export const permissions = Object.entries(PERMISSIONS).map(([key, value]) => ({
  name: value,
  value: key,
}));

/**
 * System roles for role selection UI
 */
export const roles = Object.entries(ROLES).map(([key, value]) => ({
  name: value,
  value: key,
}));
