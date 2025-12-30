import { parseISO } from 'date-fns';

/**
 * Safely parse date values that can be string, Date, or null/undefined
 * @param dateValue - The date value to parse (string | Date | null | undefined)
 * @returns Date object or undefined
 */
export const parseDateValue = (
  dateValue?: string | Date | null
): Date | undefined => {
  if (!dateValue) return undefined;

  if (typeof dateValue === 'string') {
    return parseISO(dateValue);
  }

  return dateValue;
};

/**
 * Parse date values with a fallback default value
 * @param dateValue - The date value to parse (string | Date | null | undefined)
 * @param fallback - Default value to return if parsing fails (defaults to new Date())
 * @returns Date object (never undefined)
 */
export const parseDateWithFallback = (
  dateValue?: string | Date | null,
  fallback: Date = new Date()
): Date => {
  const parsed = parseDateValue(dateValue);
  return parsed || fallback;
};

/**
 * Extract role names from AccountRole objects
 * @param roles - Array of AccountRole objects with nested role properties
 * @returns Array of role names as strings
 */
export const extractRoleNames = (
  roles?: Array<{ role?: { name?: string; id?: string } }>
): string[] => {
  if (!roles) return [];

  return roles
    .map((roleWrapper) => roleWrapper.role?.name || roleWrapper.role?.id || '')
    .filter(Boolean);
};
