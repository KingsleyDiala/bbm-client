/**
 * Permission Matcher Utility
 *
 * Provides functions to match routes against permission configurations
 * and check if a user has the required permissions/roles to access a route.
 *
 * @see /src/config/route-permissions.ts for route permission configuration
 */

import {
  routePermissions,
  type RoutePermissionConfig,
  type PermissionRequirement,
} from '@/config/route-permissions';
import { hasRole } from '@/data/api/helper/auth';

/**
 * Account type for role checking
 */
interface AccountInfo {
  roles?: Array<{ role?: { name?: string; german_name?: string } } | string>;
  [key: string]: any;
}

/**
 * Result of a route access check
 */
export interface RouteAccessResult {
  /** Whether the user is allowed to access the route */
  allowed: boolean;
  /** The matched route configuration, if any */
  matchedConfig?: RoutePermissionConfig;
  /** Reason for denial, if applicable */
  reason?:
    | 'not_authenticated'
    | 'missing_permission'
    | 'missing_role'
    | 'no_matching_route';
}

/**
 * Convert a route pattern to a regular expression
 *
 * Pattern syntax:
 * - `*` matches a single path segment (e.g., `/users/*` matches `/users/123`)
 * - `**` matches any number of path segments (e.g., `/users/**` matches `/users/123/edit`)
 *
 * @param pattern - The route pattern to convert
 * @returns A RegExp that matches the pattern
 */
export function patternToRegex(pattern: string): RegExp {
  // Escape special regex characters except * and /
  const regexStr = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    // Replace ** with a placeholder to avoid double processing
    .replace(/\*\*/g, '{{MULTI_SEGMENT}}')
    // Replace single * with single segment matcher (anything except /)
    .replace(/\*/g, '[^/]+')
    // Replace multi-segment placeholder with match-all pattern
    .replace(/\{\{MULTI_SEGMENT\}\}/g, '.*');

  // Ensure exact match by anchoring the pattern
  return new RegExp(`^${regexStr}$`);
}

/**
 * Calculate the specificity of a route pattern
 * More specific patterns should be matched first
 *
 * @param pattern - The route pattern
 * @returns A specificity score (higher = more specific)
 */
function calculateSpecificity(pattern: string): number {
  let score = 0;

  // Count literal segments (most specific)
  const segments = pattern.split('/').filter(Boolean);
  segments.forEach((segment) => {
    if (segment === '**') {
      score += 1; // Least specific wildcard
    } else if (segment === '*') {
      score += 10; // Single-segment wildcard
    } else {
      score += 100; // Literal segment
    }
  });

  // Longer patterns are generally more specific
  score += segments.length;

  return score;
}

/**
 * Find the route configuration that matches a given pathname
 * Returns the most specific matching configuration
 *
 * @param pathname - The URL pathname to match (e.g., '/fs-manager/fahrschueler/123')
 * @returns The matching route configuration, or undefined if no match
 */
export function findRouteConfig(
  pathname: string
): RoutePermissionConfig | undefined {
  // Normalize pathname (remove trailing slash, handle root)
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');

  // Find all matching configurations
  const matches: Array<{
    config: RoutePermissionConfig;
    specificity: number;
  }> = [];

  for (const config of routePermissions) {
    const regex = patternToRegex(config.pattern);
    if (regex.test(normalizedPath)) {
      matches.push({
        config,
        specificity: calculateSpecificity(config.pattern),
      });
    }
  }

  if (matches.length === 0) {
    return undefined;
  }

  // Sort by specificity (highest first) and return the most specific match
  matches.sort((a, b) => b.specificity - a.specificity);
  return matches[0].config;
}

/**
 * Check if a user meets a permission requirement
 *
 * @param requirement - The permission requirement to check
 * @param permissions - Array of permission strings the user has
 * @param account - The user's account object (for role checking)
 * @returns Whether the user meets the requirement
 */
export function checkPermissionRequirement(
  requirement: PermissionRequirement,
  permissions: string[],
  account?: AccountInfo | null
): boolean {
  switch (requirement.type) {
    case 'public':
      // Public routes are always accessible
      return true;

    case 'authenticated':
      // Just need to be logged in
      return !!account;

    case 'permission':
      // Check for a single permission
      return permissions.includes(requirement.value);

    case 'permissions':
      // Check for multiple permissions with AND or OR logic
      if (requirement.mode === 'AND') {
        return requirement.values.every((perm) => permissions.includes(perm));
      } else {
        // OR mode
        return requirement.values.some((perm) => permissions.includes(perm));
      }

    case 'role':
      // Check for a single role
      return account ? hasRole(account, requirement.value) : false;

    case 'roles':
      // Check for multiple roles with OR logic (any role grants access)
      if (!account) return false;
      return requirement.values.some((role) => hasRole(account, role));

    default:
      // Unknown requirement type - deny by default
      return false;
  }
}

/**
 * Check if a user can access a specific route
 *
 * @param pathname - The URL pathname to check
 * @param permissions - Array of permission strings the user has
 * @param account - The user's account object (for role checking)
 * @returns Result object with allowed status and details
 */
export function canAccessRoute(
  pathname: string,
  permissions: string[],
  account?: AccountInfo | null
): RouteAccessResult {
  // Find the matching route configuration
  const config = findRouteConfig(pathname);

  // If no configuration found, default behavior:
  // - If authenticated, allow (for unlisted routes that don't require specific permissions)
  // - This is a permissive default; you could change to deny by default
  if (!config) {
    return {
      allowed: !!account,
      reason: account ? undefined : 'not_authenticated',
    };
  }

  // Check if the user meets the requirement
  const allowed = checkPermissionRequirement(
    config.requirement,
    permissions,
    account
  );

  if (allowed) {
    return {
      allowed: true,
      matchedConfig: config,
    };
  }

  // Determine the reason for denial
  let reason: RouteAccessResult['reason'];
  switch (config.requirement.type) {
    case 'authenticated':
      reason = 'not_authenticated';
      break;
    case 'permission':
    case 'permissions':
      reason = 'missing_permission';
      break;
    case 'role':
    case 'roles':
      reason = 'missing_role';
      break;
    default:
      reason = 'missing_permission';
  }

  return {
    allowed: false,
    matchedConfig: config,
    reason,
  };
}

/**
 * Get all routes a user can access based on their permissions
 * Useful for filtering navigation items
 *
 * @param permissions - Array of permission strings the user has
 * @param account - The user's account object (for role checking)
 * @returns Array of accessible route patterns
 */
export function getAccessibleRoutes(
  permissions: string[],
  account?: AccountInfo | null
): string[] {
  return routePermissions
    .filter((config) =>
      checkPermissionRequirement(config.requirement, permissions, account)
    )
    .map((config) => config.pattern);
}

/**
 * Check if a menu item's href is accessible to the user
 * Helper function for navigation filtering
 *
 * @param href - The menu item's href
 * @param permissions - Array of permission strings the user has
 * @param account - The user's account object (for role checking)
 * @returns Whether the href is accessible
 */
export function isMenuItemAccessible(
  href: string | undefined,
  permissions: string[],
  account?: AccountInfo | null
): boolean {
  // Items without href are always accessible (section headers, etc.)
  if (!href) return true;

  // External links are always accessible
  if (href.startsWith('http://') || href.startsWith('https://')) {
    return true;
  }

  // Check route access
  const result = canAccessRoute(href, permissions, account);
  return result.allowed;
}
