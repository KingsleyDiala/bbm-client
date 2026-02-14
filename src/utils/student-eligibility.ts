/**
 * Student Eligibility Utility
 *
 * Checks student booking eligibility using locally available data.
 * This avoids expensive API calls for each student in a list.
 *
 * For comprehensive eligibility checks (including document signatures),
 * use the useBookingEligibility hook.
 */

import { TStudent } from 'store/fs-manager/types';
import { EligibilityIssueType } from '@/store/booking';

/**
 * Local eligibility issue with type and optional additional data
 */
export interface LocalEligibilityIssue {
  type: EligibilityIssueType;
  /** Key for translation lookup (e.g., 'eligibility.noClassAssigned') */
  messageKey: string;
  /** Optional reason text (e.g., restriction_reason from student) */
  reason?: string | null;
}

/**
 * Result of local eligibility check
 */
export interface LocalEligibilityResult {
  /** Whether the student can be selected for booking */
  canSelect: boolean;
  /** List of issues preventing booking */
  issues: LocalEligibilityIssue[];
  /** Primary issue (first and most important) */
  primaryIssue?: LocalEligibilityIssue;
}

/**
 * Check student eligibility using locally available data
 *
 * Checks (in priority order):
 * 1. Account status (deleted/archived)
 * 2. Booking restricted flag
 * 3. Class assignment
 * 4. Price list assignment
 * 5. Credit limit exceeded (balance vs credit_limit)
 *
 * Note: Does NOT check document signatures (requires API call)
 *
 * @param student - The student to check
 * @returns Eligibility result with issues
 */
export function checkStudentEligibility(
  student: TStudent
): LocalEligibilityResult {
  const issues: LocalEligibilityIssue[] = [];

  // 1. Check if account is inactive (deleted or archived)
  if (student.deleted_at || student.archived_at) {
    issues.push({
      type: 'account_inactive',
      messageKey: 'eligibility.accountInactive',
    });
  }

  // 2. Check booking restricted flag
  if (student.booking_restricted) {
    issues.push({
      type: 'booking_restricted',
      messageKey: 'eligibility.bookingRestricted',
      reason: student.restriction_reason,
    });
  }

  // 3. Check class assignment
  if (!student.classes || student.classes.length === 0) {
    issues.push({
      type: 'no_class_assigned',
      messageKey: 'eligibility.noClassAssigned',
    });
  }

  // 4. Check price list assignment
  if (!student.price_list_id && !student.price_list) {
    issues.push({
      type: 'no_price_list',
      messageKey: 'eligibility.noPriceList',
    });
  }

  // 5. Check credit limit exceeded
  // balance is positive when student has credit, negative when they owe money
  // credit_limit is the maximum debt allowed (positive number)
  if (student.credit_limit !== null && student.credit_limit !== undefined) {
    const effectiveCreditLimit = student.credit_limit;
    // If balance is more negative than the negative of the credit limit, they've exceeded
    if (student.balance < -effectiveCreditLimit) {
      issues.push({
        type: 'balance_exceeded',
        messageKey: 'eligibility.creditLimitExceeded',
      });
    }
  }

  // 6. Check instructor assignment (if driving_instructors is available)
  // Note: In instructor mode, the instructor is pre-selected, but we still check
  // if the student has any instructors assigned for completeness
  if (
    student.driving_instructors !== undefined &&
    student.driving_instructors.length === 0
  ) {
    issues.push({
      type: 'no_instructors',
      messageKey: 'eligibility.noInstructorsAssigned',
    });
  }

  return {
    canSelect: issues.length === 0,
    issues,
    primaryIssue: issues[0],
  };
}

/**
 * Get a display-friendly list of all eligibility issues
 */
export function getEligibilityIssuesList(
  result: LocalEligibilityResult,
  t: (key: string) => string
): string[] {
  return result.issues.map((issue) => {
    // If there's a specific reason (like restriction_reason), use it
    if (issue.reason) {
      return issue.reason;
    }
    // Otherwise use the translation key
    return t(issue.messageKey);
  });
}

/**
 * Get the primary reason for ineligibility
 */
export function getPrimaryEligibilityReason(
  result: LocalEligibilityResult,
  t: (key: string) => string
): string | null {
  if (!result.primaryIssue) {
    return null;
  }

  // If there's a specific reason (like restriction_reason), use it
  if (result.primaryIssue.reason) {
    return result.primaryIssue.reason;
  }

  // Otherwise use the translation key
  return t(result.primaryIssue.messageKey);
}

/**
 * Check if a specific issue type exists
 */
export function hasEligibilityIssue(
  result: LocalEligibilityResult,
  type: EligibilityIssueType
): boolean {
  return result.issues.some((issue) => issue.type === type);
}
