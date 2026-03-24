/**
 * Route Permission Configuration
 *
 * This file is the single source of truth for mapping routes to required permissions.
 * It supports pattern matching with wildcards for flexible route matching.
 *
 * Pattern syntax:
 * - Exact match: '/fs-manager/students'
 * - Single segment wildcard: '/fs-manager/students/*' (matches one path segment)
 * - Multi-segment wildcard: '/fs-manager/students/**' (matches any nested path)
 *
 * @see /docs/PERMISSION_MATRIX.md for complete permission documentation
 */

import { PERMISSIONS, ROLES } from '@/data/api/helper/auth';

// Type definitions
export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type RoleType = (typeof ROLES)[keyof typeof ROLES];

/**
 * Permission requirement types for flexible access control
 */
export type PermissionRequirement =
  | { type: 'permission'; value: PermissionType }
  | { type: 'permissions'; values: PermissionType[]; mode: 'AND' | 'OR' }
  | { type: 'role'; value: RoleType }
  | { type: 'roles'; values: RoleType[]; mode: 'OR' }
  | { type: 'authenticated' } // Just needs to be logged in
  | { type: 'public' }; // No auth required

/**
 * Route permission configuration interface
 */
export interface RoutePermissionConfig {
  /** Route pattern to match. Supports * (single segment) and ** (multiple segments) */
  pattern: string;
  /** Permission requirement for this route */
  requirement: PermissionRequirement;
}

/**
 * Route permissions configuration
 *
 * IMPORTANT: More specific patterns should come BEFORE less specific ones.
 * The first matching pattern wins.
 *
 * Example ordering:
 * 1. '/fs-manager/students/create' (most specific - CREATE)
 * 2. '/fs-manager/students/{id}/edit' (specific action - UPDATE)
 * 3. '/fs-manager/students/{id}' (single ID - READ)
 * 4. '/fs-manager/students' (list view - READ)
 */
export const routePermissions: RoutePermissionConfig[] = [
  // ============================================
  // STUDENTS
  // ============================================
  {
    pattern: '/fs-manager/students/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/students/new-entries/**',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/students/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/students/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },
  {
    pattern: '/fs-manager/students',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },

  // ============================================
  // INSTRUCTORS
  // ============================================
  {
    pattern: '/fs-manager/instructors/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/instructors/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/instructors/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/instructors',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INSTRUCTORS },
  },

  // ============================================
  // VEHICLES
  // ============================================
  {
    pattern: '/fs-manager/vehicles/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_VEHICLES },
  },
  {
    pattern: '/fs-manager/vehicles/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_VEHICLES },
  },
  {
    pattern: '/fs-manager/vehicles/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_VEHICLES },
  },
  {
    pattern: '/fs-manager/vehicles',
    requirement: { type: 'permission', value: PERMISSIONS.READ_VEHICLES },
  },

  // ============================================
  // CALENDAR & SCHEDULING
  // ============================================
  {
    pattern: '/fs-manager/calendar',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/calendar/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/event-calendar',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },

  // ============================================
  // COURSE PLANNER
  // ============================================
  {
    pattern: '/fs-manager/course-planner/create',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/course-planner/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/course-planner/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/course-planner',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },

  // ============================================
  // EXAM PLANNER
  // ============================================
  {
    pattern: '/fs-manager/exam-planner/create',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/exam-planner/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/exam-planner/**',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/exam-planner',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },

  // ============================================
  // FINSUITE - Documents
  // ============================================
  {
    pattern: '/fs-manager/finsuite/documents/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/documents/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/documents/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/documents',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },

  // ============================================
  // FINSUITE - Document Configuration (Templates)
  // ============================================
  {
    pattern: '/fs-manager/finsuite/document-config/create',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.CREATE_DOCUMENT_TEMPLATE,
    },
  },
  {
    pattern: '/fs-manager/finsuite/document-config/*/edit',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.UPDATE_DOCUMENT_TEMPLATE,
    },
  },
  {
    pattern: '/fs-manager/finsuite/document-config/**',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_DOCUMENT_TEMPLATE,
    },
  },
  {
    pattern: '/fs-manager/finsuite/document-config',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_DOCUMENT_TEMPLATE,
    },
  },

  // ============================================
  // FINSUITE - Invoices & Pricing
  // ============================================
  {
    pattern: '/fs-manager/finsuite/invoices/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/invoices/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/invoices/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/invoices',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/overdue-invoices',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/price-list/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/price-list',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/training-hours/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/training-hours',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },

  // ============================================
  // FINSUITE - Coupons
  // ============================================
  {
    pattern: '/fs-manager/finsuite/coupons/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/coupons',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },

  // ============================================
  // FINSUITE - Reconciliation
  // ============================================
  {
    pattern: '/fs-manager/finsuite/reconciliation/discrepancies',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_FINANCIAL_REPORTS,
    },
  },
  {
    pattern: '/fs-manager/finsuite/reconciliation/runs',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_FINANCIAL_REPORTS,
    },
  },
  {
    pattern: '/fs-manager/finsuite/reconciliation/**',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_FINANCIAL_REPORTS,
    },
  },
  {
    pattern: '/fs-manager/finsuite/reconciliation',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.READ_FINANCIAL_REPORTS,
    },
  },

  // ============================================
  // FINSUITE - Settings
  // ============================================
  {
    pattern: '/fs-manager/finsuite/settings',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // ============================================
  // FINSUITE - Cost Estimates
  // ============================================
  {
    pattern: '/fs-manager/finsuite/cost-estimates/create',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.CREATE_COST_ESTIMATE,
    },
  },
  {
    pattern: '/fs-manager/finsuite/cost-estimates/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_COST_ESTIMATE },
  },
  {
    pattern: '/fs-manager/finsuite/cost-estimates',
    requirement: { type: 'permission', value: PERMISSIONS.READ_COST_ESTIMATE },
  },

  // FINSUITE - Main dashboard
  {
    pattern: '/fs-manager/finsuite',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },

  // ============================================
  // MASTER DATA - Branches
  // ============================================
  {
    pattern: '/fs-manager/master-data/branches/create',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/master-data/branches/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/master-data/branches/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/master-data/branches',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },

  // ============================================
  // MASTER DATA - Company Settings
  // ============================================
  {
    pattern: '/fs-manager/master-data/company/**',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
    },
  },
  {
    pattern: '/fs-manager/master-data/company',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.MANAGE_COMPANY_SETTINGS,
    },
  },

  // ============================================
  // MASTER DATA - Payment Methods
  // ============================================
  {
    pattern: '/fs-manager/master-data/payment-methods/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },
  {
    pattern: '/fs-manager/master-data/payment-methods',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },

  // ============================================
  // MASTER DATA - Classes, TUV, Lesson Templates, Credit Rules
  // (System management permissions)
  // ============================================
  {
    pattern: '/fs-manager/master-data/classes/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/classes',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/tuv/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/tuv',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/lesson-templates/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/master-data/lesson-templates',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/master-data/credit-rules/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/credit-rules',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // ============================================
  // MASTER DATA - ADK Curriculum
  // ============================================
  {
    pattern: '/fs-manager/master-data/adk-curriculum/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/master-data/adk-curriculum',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // MASTER DATA - Main index
  {
    pattern: '/fs-manager/master-data',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // ============================================
  // CONTACTS (Standalone App)
  // ============================================
  {
    pattern: '/contacts/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_CONTACTS },
  },
  {
    pattern: '/contacts',
    requirement: { type: 'permission', value: PERMISSIONS.READ_CONTACTS },
  },

  // ============================================
  // COST CARRIERS
  // ============================================
  {
    pattern: '/fs-manager/cost-carriers/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/cost-carriers/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/cost-carriers/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },
  {
    pattern: '/fs-manager/cost-carriers',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },

  // ============================================
  // REQUESTS (Leave Requests + Deletion Requests)
  // ============================================
  {
    pattern: '/fs-manager/requests/leave-requests/**',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.APPROVE_LEAVE_REQUESTS,
    },
  },
  {
    pattern: '/fs-manager/requests/leave-requests',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.APPROVE_LEAVE_REQUESTS,
    },
  },
  {
    pattern: '/fs-manager/requests/deletion-requests',
    requirement: {
      type: 'roles',
      values: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OWNER],
      mode: 'OR',
    },
  },
  {
    pattern: '/fs-manager/requests',
    requirement: {
      type: 'permission',
      value: PERMISSIONS.APPROVE_LEAVE_REQUESTS,
    },
  },

  // ============================================
  // DRIVING SCHOOL DASHBOARD (Main Landing Page)
  // ============================================
  {
    pattern: '/driving-school/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_FAHRSCHULE },
  },
  {
    pattern: '/driving-school',
    requirement: { type: 'permission', value: PERMISSIONS.READ_FAHRSCHULE },
  },

  // ============================================
  // ROLES & PERMISSIONS MANAGEMENT
  // ============================================
  {
    pattern: '/roles-permissions',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_ROLES },
  },

  // ============================================
  // FILE MANAGER
  // ============================================
  {
    pattern: '/file-manager/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },
  {
    pattern: '/file-manager',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },
  {
    pattern: '/file/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },
  {
    pattern: '/file',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },

  // ============================================
  // STANDALONE INVOICE APP
  // ============================================
  {
    pattern: '/invoice/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INVOICES },
  },
  {
    pattern: '/invoice/recurring/create',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INVOICES },
  },
  {
    pattern: '/invoice/recurring/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INVOICES },
  },
  {
    pattern: '/invoice/recurring',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/invoice/*/edit',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INVOICES },
  },
  {
    pattern: '/invoice/customers',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/invoice/products',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/invoice/settings/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },
  {
    pattern: '/invoice/settings',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },
  {
    pattern: '/invoice/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/invoice',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },

  // ============================================
  // EMAIL APP
  // ============================================
  {
    pattern: '/email/compose',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/email/settings/**',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/email/settings',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/email/**',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/email',
    requirement: { type: 'authenticated' },
  },

  // ============================================
  // NOTIFICATIONS
  // ============================================
  {
    pattern: '/notifications',
    requirement: { type: 'authenticated' },
  },

  // ============================================
  // HELP CENTER
  // ============================================
  {
    pattern: '/help-center/**',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/help-center',
    requirement: { type: 'authenticated' },
  },

  // ============================================
  // EXECUTIVE DASHBOARD (Admin-only)
  // ============================================
  {
    pattern: '/executive',
    requirement: {
      type: 'roles',
      values: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OWNER],
      mode: 'OR',
    },
  },

  // ============================================
  // DATA RETENTION (Admin roles only)
  // ============================================
  {
    pattern: '/settings/data-retention',
    requirement: {
      type: 'roles',
      values: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OWNER],
      mode: 'OR',
    },
  },

  // ============================================
  // ACCOUNT & SETTINGS (Authenticated only)
  // ============================================
  {
    pattern: '/account/**',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/account',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/settings/security',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SYSTEM },
  },
  {
    pattern: '/settings',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SYSTEM },
  },
  {
    pattern: '/settings/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SYSTEM },
  },
  {
    pattern: '/profile',
    requirement: { type: 'authenticated' },
  },

  // ============================================
  // ACCESS DENIED (always accessible when authenticated)
  // ============================================
  {
    pattern: '/access-denied',
    requirement: { type: 'authenticated' },
  },

  // ============================================
  // WEBSITE CMS (Admin roles only)
  // ============================================
  {
    pattern: '/website/**',
    requirement: {
      type: 'roles',
      values: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OWNER],
      mode: 'OR',
    },
  },
  {
    pattern: '/website',
    requirement: {
      type: 'roles',
      values: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.OWNER],
      mode: 'OR',
    },
  },

  // ============================================
  // HOME / DEFAULT ROUTES
  // ============================================
  {
    pattern: '/',
    requirement: { type: 'authenticated' },
  },
];

/**
 * Helper function to get required permission for a route
 * Used for debugging and documentation purposes
 */
export function getRoutePermission(
  pattern: string
): PermissionRequirement | undefined {
  const config = routePermissions.find((r) => r.pattern === pattern);
  return config?.requirement;
}
