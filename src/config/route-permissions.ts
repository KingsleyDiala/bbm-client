/**
 * Route Permission Configuration
 *
 * This file is the single source of truth for mapping routes to required permissions.
 * It supports pattern matching with wildcards for flexible route matching.
 *
 * Pattern syntax:
 * - Exact match: '/fs-manager/fahrschueler'
 * - Single segment wildcard: '/fs-manager/fahrschueler/*' (matches one path segment)
 * - Multi-segment wildcard: '/fs-manager/fahrschueler/**' (matches any nested path)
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
 * 1. '/fs-manager/fahrschueler/anlegen' (most specific - CREATE)
 * 2. '/fs-manager/fahrschueler/{id}/bearbeiten' (specific action - UPDATE)
 * 3. '/fs-manager/fahrschueler/{id}' (single ID - READ)
 * 4. '/fs-manager/fahrschueler' (list view - READ)
 */
export const routePermissions: RoutePermissionConfig[] = [
  // ============================================
  // STUDENTS (Fahrschüler)
  // ============================================
  {
    pattern: '/fs-manager/fahrschueler/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/fahrschueler/new-entries/**',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/fahrschueler/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/fahrschueler/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },
  {
    pattern: '/fs-manager/fahrschueler',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },

  // ============================================
  // INSTRUCTORS (Fahrlehrer)
  // ============================================
  {
    pattern: '/fs-manager/fahrlehrer/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/fahrlehrer/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/fahrlehrer/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INSTRUCTORS },
  },
  {
    pattern: '/fs-manager/fahrlehrer',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INSTRUCTORS },
  },

  // ============================================
  // VEHICLES (Fahrzeuge)
  // ============================================
  {
    pattern: '/fs-manager/fahrzeuge/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_VEHICLES },
  },
  {
    pattern: '/fs-manager/fahrzeuge/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_VEHICLES },
  },
  {
    pattern: '/fs-manager/fahrzeuge/*',
    requirement: { type: 'permission', value: PERMISSIONS.READ_VEHICLES },
  },
  {
    pattern: '/fs-manager/fahrzeuge',
    requirement: { type: 'permission', value: PERMISSIONS.READ_VEHICLES },
  },

  // ============================================
  // CALENDAR & SCHEDULING
  // ============================================
  {
    pattern: '/fs-manager/kalender',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/kalender/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/event-calendar',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },

  // ============================================
  // COURSE PLANNER (Kursplanner)
  // ============================================
  {
    pattern: '/fs-manager/kursplanner/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/kursplanner/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/kursplanner/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/kursplanner',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },

  // ============================================
  // EXAM PLANNER (Prüfungsplaner)
  // ============================================
  {
    pattern: '/fs-manager/pruefungsplaner/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/pruefungsplaner/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/pruefungsplaner/**',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },
  {
    pattern: '/fs-manager/pruefungsplaner',
    requirement: { type: 'permission', value: PERMISSIONS.SCHEDULE_EXAMS },
  },

  // ============================================
  // FINSUITE - Documents
  // ============================================
  {
    pattern: '/fs-manager/finsuite/dokumente/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/dokumente/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/dokumente/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },
  {
    pattern: '/fs-manager/finsuite/dokumente',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENTS },
  },

  // ============================================
  // FINSUITE - Document Configuration (Templates)
  // ============================================
  {
    pattern: '/fs-manager/finsuite/dokument-konfiguration/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_DOCUMENT_TEMPLATE },
  },
  {
    pattern: '/fs-manager/finsuite/dokument-konfiguration/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_DOCUMENT_TEMPLATE },
  },
  {
    pattern: '/fs-manager/finsuite/dokument-konfiguration/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENT_TEMPLATE },
  },
  {
    pattern: '/fs-manager/finsuite/dokument-konfiguration',
    requirement: { type: 'permission', value: PERMISSIONS.READ_DOCUMENT_TEMPLATE },
  },

  // ============================================
  // FINSUITE - Invoices & Pricing
  // ============================================
  {
    pattern: '/fs-manager/finsuite/rechnungen/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/rechnungen/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/rechnungen/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/rechnungen',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/offene-rechnungen',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/preisliste/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/preisliste',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/ausbildungsstunden/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },
  {
    pattern: '/fs-manager/finsuite/ausbildungsstunden',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },

  // FINSUITE - Main dashboard
  {
    pattern: '/fs-manager/finsuite',
    requirement: { type: 'permission', value: PERMISSIONS.READ_INVOICES },
  },

  // ============================================
  // STAMMDATEN - Branches (Filialen)
  // ============================================
  {
    pattern: '/fs-manager/stammdaten/filialen/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/stammdaten/filialen/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/stammdaten/filialen/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },
  {
    pattern: '/fs-manager/stammdaten/filialen',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_BRANCHES },
  },

  // ============================================
  // STAMMDATEN - Company Settings (Unternehmen)
  // ============================================
  {
    pattern: '/fs-manager/stammdaten/unternehmen/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_COMPANY_SETTINGS },
  },
  {
    pattern: '/fs-manager/stammdaten/unternehmen',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_COMPANY_SETTINGS },
  },

  // ============================================
  // STAMMDATEN - Payment Methods (Zahlungsart)
  // ============================================
  {
    pattern: '/fs-manager/stammdaten/zahlungsart/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },
  {
    pattern: '/fs-manager/stammdaten/zahlungsart',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_PAYMENTS },
  },

  // ============================================
  // STAMMDATEN - Classes, TUV, Lesson Templates, Credit Rules
  // (System management permissions)
  // ============================================
  {
    pattern: '/fs-manager/stammdaten/klassen/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/stammdaten/klassen',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/stammdaten/tuv/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/stammdaten/tuv',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/stammdaten/lesson-templates/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/stammdaten/lesson-templates',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_SCHEDULE },
  },
  {
    pattern: '/fs-manager/stammdaten/anrechnungsregeln/**',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },
  {
    pattern: '/fs-manager/stammdaten/anrechnungsregeln',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // STAMMDATEN - Main index
  {
    pattern: '/fs-manager/stammdaten',
    requirement: { type: 'permission', value: PERMISSIONS.MANAGE_FAHRSCHULE },
  },

  // ============================================
  // COST CARRIERS (Kostenträger)
  // ============================================
  {
    pattern: '/fs-manager/kostentraeger/anlegen',
    requirement: { type: 'permission', value: PERMISSIONS.CREATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/kostentraeger/*/bearbeiten',
    requirement: { type: 'permission', value: PERMISSIONS.UPDATE_STUDENTS },
  },
  {
    pattern: '/fs-manager/kostentraeger/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },
  {
    pattern: '/fs-manager/kostentraeger',
    requirement: { type: 'permission', value: PERMISSIONS.READ_STUDENTS },
  },

  // ============================================
  // ANALYTICS DASHBOARD
  // ============================================
  {
    pattern: '/fs-manager/analysen/**',
    requirement: { type: 'permission', value: PERMISSIONS.READ_ANALYTICS },
  },
  {
    pattern: '/fs-manager/analysen',
    requirement: { type: 'permission', value: PERMISSIONS.READ_ANALYTICS },
  },

  // ============================================
  // FAHRSCHULE OVERVIEW
  // ============================================
  {
    pattern: '/fahrschule',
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
    pattern: '/einstellungen/data-retention',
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
    pattern: '/einstellungen',
    requirement: { type: 'authenticated' },
  },
  {
    pattern: '/settings/**',
    requirement: { type: 'authenticated' },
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
