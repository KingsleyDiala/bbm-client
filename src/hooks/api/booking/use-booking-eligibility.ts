/**
 * Booking Eligibility Hook
 *
 * Checks if a student is eligible to make a booking.
 * Uses the /booking-requests/student-eligibility/:studentId endpoint which checks:
 * - Credit balance / booking restrictions
 * - Document signing status (REQUIRED documents must be signed)
 * - Class assignment
 * - Instructor assignment (checked locally from student data)
 */

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import { TStudent } from 'store/fs-manager/types';
import { accountApi } from '@/utils/api-core';
import {
  bookingQueryKeys,
  BookingEligibility,
  EligibilityIssue,
  EligibilityIssueType,
} from '@/store/booking';
import { creditTransactionApiHelper } from '@/data/api/helper/fahrschule/credit-transaction-data';

/**
 * Helper to extract API error message
 */
const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
};

/**
 * Backend booking info response type
 */
interface StudentBookingInfoResponse {
  success: boolean;
  data: {
    student_id: string;
    student_name: string;
    booking_restricted: boolean;
    restriction_reason?: string | null;
    available_classes: Array<{
      id: string;
      name: string;
    }>;
    price_list?: {
      id: string;
      name: string;
    } | null;
    // Document eligibility for booking
    documents_signed: boolean;
    missing_documents?: string[];
    missing_documents_message?: string;
    // Combined eligibility check
    can_book: boolean;
    cannot_book_reason?: string;
  };
}

interface UseBookingEligibilityOptions {
  /** Enable/disable the query */
  enabled?: boolean;
}

interface UseBookingEligibilityResult {
  /** Full eligibility check result */
  eligibility: BookingEligibility | null;
  /** Whether eligibility check is loading */
  isLoading: boolean;
  /** Whether there's an error */
  isError: boolean;
  /** Error message if any */
  error: Error | null;
  /** Quick check: can the student book? */
  canBook: boolean;
  /** List of issues preventing booking */
  issues: EligibilityIssue[];
  /** Refetch eligibility */
  refetch: () => void;
}

/**
 * Check booking eligibility for a student
 *
 * Uses the comprehensive backend endpoint that checks:
 * - Booking restrictions
 * - Document signature status (blocks if required documents are unsigned)
 * - Class assignment
 * - Price list assignment
 *
 * @param studentId - The student ID to check
 * @param student - Optional student data for additional checks (instructor assignment)
 * @param options - Query options
 * @returns Eligibility check result
 *
 * @example
 * ```tsx
 * const { canBook, issues } = useBookingEligibility(studentId, student);
 *
 * if (!canBook) {
 *   return <EligibilityBlocker issues={issues} />;
 * }
 * ```
 */
export function useBookingEligibility(
  studentId: string | undefined,
  student?: TStudent | null,
  options: UseBookingEligibilityOptions = {}
): UseBookingEligibilityResult {
  const t = useTranslations('booking');

  const query = useQuery<BookingEligibility, Error>({
    queryKey: bookingQueryKeys.eligibility(studentId || ''),
    queryFn: async () => {
      if (!studentId) {
        return {
          canBook: false,
          reason: t('eligibility.noStudentId'),
          issues: [],
        };
      }

      const issues: EligibilityIssue[] = [];

      // Use the student-eligibility endpoint (for instructors/admins booking on behalf of a student)
      // This endpoint takes studentId as a URL parameter
      try {
        const response = await accountApi.get(
          `/fahrschule/booking-requests/student-eligibility/${studentId}`
        );
        const responseData = response.data as StudentBookingInfoResponse;
        const bookingInfo = responseData.data;

        // Check if booking is blocked (includes document check)
        if (!bookingInfo.can_book) {
          // Determine the issue type based on the reason
          let issueType: EligibilityIssueType = 'booking_restricted';

          if (
            !bookingInfo.documents_signed &&
            bookingInfo.missing_documents?.length
          ) {
            issueType = 'documents_unsigned';
          } else if (bookingInfo.booking_restricted) {
            issueType = 'booking_restricted';
          } else if (!bookingInfo.available_classes?.length) {
            issueType = 'no_class_assigned';
          } else if (!bookingInfo.price_list) {
            issueType = 'no_price_list';
          }

          issues.push({
            type: issueType,
            message:
              bookingInfo.cannot_book_reason ||
              t('eligibility.bookingRestricted'),
            // Add action URL for document issues
            ...(issueType === 'documents_unsigned' && {
              actionUrl: `/fs-manager/fahrschueler/details/${studentId}?tab=documents`,
              actionLabel: t('eligibility.signDocuments'),
            }),
            // Add action URL for class issues
            ...(issueType === 'no_class_assigned' && {
              actionUrl: `/fs-manager/fahrschueler/details/${studentId}`,
              actionLabel: t('eligibility.assignClass'),
            }),
            // Add action URL for price list issues
            ...(issueType === 'no_price_list' && {
              actionUrl: `/fs-manager/fahrschueler/details/${studentId}`,
              actionLabel: t('eligibility.assignPriceList'),
            }),
          });
        }
      } catch (error) {
        // If API fails, log but don't block (graceful degradation)
        console.error(
          'Error checking booking eligibility:',
          getErrorMessage(error, 'Unknown error')
        );
      }

      // Check credit limit via the payments/can-book endpoint
      try {
        const canBookResponse =
          await creditTransactionApiHelper.canBook(studentId);
        const canBookData = canBookResponse.data.data;

        if (!canBookData.canBook) {
          issues.push({
            type: 'balance_exceeded' as EligibilityIssueType,
            message: canBookData.reason || t('eligibility.creditLimitExceeded'),
            actionUrl: `/fs-manager/fahrschueler/details/${studentId}?tab=credit`,
            actionLabel: t('eligibility.topUp'),
          });
        }
      } catch (error) {
        // If credit check fails, log but don't block
        console.error(
          'Error checking credit limit:',
          getErrorMessage(error, 'Unknown error')
        );
      }

      // Additional checks from student data (instructor assignment)
      if (student) {
        // Check instructor assignment (not checked by backend endpoint)
        if (
          !student.driving_instructors ||
          student.driving_instructors.length === 0
        ) {
          issues.push({
            type: 'no_instructors' as EligibilityIssueType,
            message: t('eligibility.noInstructorsAssigned'),
            actionUrl: `/fs-manager/fahrschueler/details/${studentId}`,
            actionLabel: t('eligibility.assignInstructor'),
          });
        }

        // Check if student account is active (not archived/deleted)
        if (student.archived_at || student.deleted_at) {
          issues.push({
            type: 'account_inactive' as EligibilityIssueType,
            message: t('eligibility.accountInactive'),
          });
        }
      }

      return {
        canBook: issues.length === 0,
        reason: issues.length > 0 ? issues[0].message : undefined,
        issues,
      };
    },
    enabled: options.enabled !== false && !!studentId,
    staleTime: 60000, // 1 minute
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    eligibility: query.data || null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error || null,
    canBook: query.data?.canBook ?? false,
    issues: query.data?.issues ?? [],
    refetch: query.refetch,
  };
}

/**
 * Hook to check if specific issues exist
 */
export function useHasEligibilityIssue(
  studentId: string | undefined,
  student?: TStudent | null
) {
  const { issues } = useBookingEligibility(studentId, student);

  return {
    hasDocumentsIssue: issues.some((i) => i.type === 'documents_unsigned'),
    hasBalanceIssue: issues.some((i) => i.type === 'balance_exceeded'),
    hasRestrictionIssue: issues.some((i) => i.type === 'booking_restricted'),
    hasClassIssue: issues.some((i) => i.type === 'no_class_assigned'),
    hasPriceListIssue: issues.some((i) => i.type === 'no_price_list'),
    hasInstructorIssue: issues.some((i) => i.type === 'no_instructors'),
    hasAccountIssue: issues.some((i) => i.type === 'account_inactive'),
  };
}

export default useBookingEligibility;
