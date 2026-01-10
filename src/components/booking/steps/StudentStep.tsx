'use client';

/**
 * StudentStep - Step 1 for Instructor Mode: Select Student
 *
 * First step in the instructor booking wizard where instructors select a student.
 * Shows assigned students with their classes and booking eligibility status.
 *
 * Students are disabled and shown with warnings if they:
 * - Have booking restrictions
 * - Have no class assigned
 * - Have no price list assigned
 * - Have exceeded their credit limit
 * - Have no instructors assigned
 * - Have an inactive account (archived/deleted)
 * - Have unsigned required documents (checked via API on selection)
 */

import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import {
  PiCheck,
  PiMagnifyingGlass,
  PiWarningCircle,
  PiGraduationCap,
  PiCreditCard,
  PiFileText,
  PiUserCircle,
  PiChalkboardTeacher,
  PiSpinner,
} from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { Avatar, Input } from 'rizzui';

import { TStudent, TInstructor } from 'store/fs-manager/types';
import {
  selectedStudentAtom,
  setStudentAtom,
  SelectedStudent,
} from '@/store/booking';
import { staggerContainer, cardVariants } from '../animations';
import {
  checkStudentEligibility,
  LocalEligibilityResult,
} from '@/utils/student-eligibility';
import { accountApi } from '@/utils/api-core';
import { useModalStack } from '@/app/shared/modal-views/modal-stack/modal-stack-context';
import { BookingErrorModalContent } from '../BookingErrorModal';

// ============================================================================
// Types
// ============================================================================

interface StudentStepProps {
  instructor: TInstructor;
}

// ============================================================================
// Student Card
// ============================================================================

interface StudentCardProps {
  student: TStudent;
  isSelected: boolean;
  isChecking: boolean;
  onSelect: () => void;
  eligibility: LocalEligibilityResult;
}

/**
 * Get icon for eligibility issue type
 */
function getIssueIcon(type: string) {
  switch (type) {
    case 'balance_exceeded':
      return <PiCreditCard className="h-3 w-3" />;
    case 'no_price_list':
      return <PiFileText className="h-3 w-3" />;
    case 'no_instructors':
      return <PiChalkboardTeacher className="h-3 w-3" />;
    case 'account_inactive':
      return <PiUserCircle className="h-3 w-3" />;
    case 'no_class_assigned':
      return <PiGraduationCap className="h-3 w-3" />;
    default:
      return <PiWarningCircle className="h-3 w-3" />;
  }
}

function StudentCard({
  student,
  isSelected,
  isChecking,
  onSelect,
  eligibility,
}: StudentCardProps) {
  const t = useTranslations('booking');
  const fullName = `${student.first_name} ${student.last_name}`;
  const hasClasses = student.classes && student.classes.length > 0;

  // Use eligibility result to determine if student can be selected
  const isDisabled = !eligibility.canSelect || isChecking;

  // Get translated messages for all issues
  const issueMessages = eligibility.issues.map((issue) => {
    // If there's a specific reason (like restriction_reason), use it
    if (issue.reason) {
      return { type: issue.type, message: issue.reason };
    }
    // Otherwise use the translation key
    return { type: issue.type, message: t(issue.messageKey) };
  });

  return (
    <motion.button
      type="button"
      variants={cardVariants}
      whileTap={isDisabled ? undefined : { scale: 0.99 }}
      onClick={isDisabled ? undefined : onSelect}
      disabled={isDisabled}
      className={cn(
        'relative flex w-full items-center gap-4 rounded-xl p-4 text-left transition-all duration-200 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        !eligibility.canSelect
          ? 'cursor-not-allowed border border-gray-200 bg-gray-50 opacity-60'
          : isChecking
            ? 'cursor-wait border border-primary bg-primary/5'
            : isSelected
              ? 'border-2 border-primary bg-primary/5 shadow-sm'
              : 'border border-gray-200 bg-gray-0 hover:border-primary'
      )}
    >
      {/* Avatar */}
      <Avatar
        name={fullName}
        src={student.image?.url}
        size="lg"
        className="flex-shrink-0"
      />

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-medium text-gray-900">{fullName}</h4>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          {/* Classes badges */}
          {hasClasses ? (
            student.classes.slice(0, 3).map((cls) => (
              <span
                key={cls.id}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                  'bg-blue-100 text-blue-700'
                )}
              >
                <PiGraduationCap className="h-3 w-3" />
                {cls.name}
              </span>
            ))
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
              {t('student.noClasses')}
            </span>
          )}
          {student.classes && student.classes.length > 3 && (
            <span className="text-xs text-gray-500">
              +{student.classes.length - 3}
            </span>
          )}
        </div>

        {/* Eligibility issues indicator */}
        {isDisabled && issueMessages.length > 0 && (
          <div className="mt-2 space-y-1">
            {/* Show up to 2 issues directly */}
            {issueMessages.slice(0, 2).map((issue, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 text-xs text-red-600"
              >
                {getIssueIcon(issue.type)}
                <span>{issue.message}</span>
              </div>
            ))}
            {/* Show count of additional issues if more than 2 */}
            {issueMessages.length > 2 && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <PiWarningCircle className="h-3 w-3" />
                <span>
                  {t('student.additionalIssues', {
                    count: issueMessages.length - 2,
                  })}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selection/Loading indicator */}
      {isChecking ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex h-8 w-8 items-center justify-center"
        >
          <PiSpinner className="h-5 w-5 animate-spin text-primary" />
        </motion.div>
      ) : isSelected ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-gray-0"
        >
          <PiCheck className="h-5 w-5" />
        </motion.div>
      ) : null}
    </motion.button>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function StudentSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-200 p-4"
        >
          <div className="h-12 w-12 rounded-full bg-gray-200" />
          <div className="flex-1">
            <div className="h-5 w-32 rounded bg-gray-200" />
            <div className="mt-2 flex gap-2">
              <div className="h-5 w-16 rounded-full bg-gray-200" />
              <div className="h-5 w-16 rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Empty State
// ============================================================================

function EmptyStudents() {
  const t = useTranslations('booking');

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <span className="text-4xl">👨‍🎓</span>
      <p className="mt-2 text-gray-500">{t('student.noStudents')}</p>
      <p className="mt-1 text-sm text-gray-400">
        {t('student.noStudentsDescription')}
      </p>
    </div>
  );
}

// ============================================================================
// No Search Results
// ============================================================================

function NoSearchResults({ searchTerm }: { searchTerm: string }) {
  const t = useTranslations('booking');

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <PiMagnifyingGlass className="h-12 w-12 text-gray-300" />
      <p className="mt-2 text-gray-500">
        {t('student.noSearchResults', { searchTerm })}
      </p>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * API response type for student eligibility check
 */
interface StudentEligibilityResponse {
  success: boolean;
  data: {
    student_id: string;
    student_name: string;
    booking_restricted: boolean;
    restriction_reason?: string | null;
    available_classes: Array<{ id: string; name: string }>;
    price_list?: { id: string; name: string } | null;
    documents_signed: boolean;
    missing_documents?: string[];
    missing_documents_message?: string;
    can_book: boolean;
    cannot_book_reason?: string;
  };
}

export default function StudentStep({ instructor }: StudentStepProps) {
  const t = useTranslations('booking');

  // Local state for search
  const [searchTerm, setSearchTerm] = useState('');

  // State for tracking which student is being checked via API
  const [checkingStudentId, setCheckingStudentId] = useState<string | null>(
    null
  );

  // State for error message (triggers modal)
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal stack for stacked error modal
  const { pushModal, popModal } = useModalStack();
  const errorModalKeyRef = useRef<string | null>(null);

  // Store functions in refs to avoid dependency issues in useEffect
  const pushModalRef = useRef(pushModal);
  const popModalRef = useRef(popModal);
  pushModalRef.current = pushModal;
  popModalRef.current = popModal;

  // Atoms
  const [selectedStudent] = useAtom(selectedStudentAtom);
  const setStudent = useSetAtom(setStudentAtom);

  // Show error modal using modal stack when errorMessage changes
  useEffect(() => {
    if (errorMessage) {
      // Close previous error modal if any
      if (errorModalKeyRef.current) {
        popModalRef.current();
      }

      // Push new error modal onto stack
      const handleClose = () => {
        popModalRef.current();
        setErrorMessage(null);
        errorModalKeyRef.current = null;
      };

      errorModalKeyRef.current = pushModalRef.current({
        view: (
          <BookingErrorModalContent
            message={errorMessage}
            title={t('eligibility.title')}
            onClose={handleClose}
          />
        ),
        options: {
          size: 'sm',
          placement: 'center',
          backdrop: 'opaque',
          isDismissible: true,
          noPadding: true,
        },
      });
    }
    // Only depend on errorMessage - functions are accessed via refs
  }, [errorMessage, t]);

  // Cleanup on unmount only
  useEffect(() => {
    return () => {
      if (errorModalKeyRef.current) {
        popModalRef.current();
        errorModalKeyRef.current = null;
      }
    };
  }, []);

  // Get students from instructor
  const students = instructor.students || [];

  // Filter students by search term
  const filteredStudents = useMemo(() => {
    if (!searchTerm.trim()) return students;

    const search = searchTerm.toLowerCase();
    return students.filter((student) => {
      const fullName =
        `${student.first_name} ${student.last_name}`.toLowerCase();
      const email = student.email?.toLowerCase() || '';
      return fullName.includes(search) || email.includes(search);
    });
  }, [students, searchTerm]);

  // Compute eligibility for all students
  const studentEligibilities = useMemo(() => {
    const map = new Map<string, LocalEligibilityResult>();
    students.forEach((student) => {
      map.set(student.id, checkStudentEligibility(student));
    });
    return map;
  }, [students]);

  // Sort students: eligible first, then by name
  const sortedStudents = useMemo(() => {
    return [...filteredStudents].sort((a, b) => {
      const aEligibility = studentEligibilities.get(a.id);
      const bEligibility = studentEligibilities.get(b.id);

      // Eligible students go first
      const aCanSelect = aEligibility?.canSelect ?? true;
      const bCanSelect = bEligibility?.canSelect ?? true;
      if (aCanSelect && !bCanSelect) return -1;
      if (!aCanSelect && bCanSelect) return 1;

      // Among ineligible students, sort by number of issues (fewer issues first)
      if (!aCanSelect && !bCanSelect) {
        const aIssueCount = aEligibility?.issues.length ?? 0;
        const bIssueCount = bEligibility?.issues.length ?? 0;
        if (aIssueCount !== bIssueCount) {
          return aIssueCount - bIssueCount;
        }
      }

      // Alphabetical
      return `${a.first_name} ${a.last_name}`.localeCompare(
        `${b.first_name} ${b.last_name}`
      );
    });
  }, [filteredStudents, studentEligibilities]);

  // Handle student selection with API eligibility check
  const handleStudentSelect = useCallback(
    async (student: TStudent) => {
      // Check local eligibility first
      const eligibility = studentEligibilities.get(student.id);
      if (!eligibility?.canSelect) return;

      // Don't check if already checking
      if (checkingStudentId) return;

      // Set loading state
      setCheckingStudentId(student.id);

      try {
        // Make API call to check full eligibility including documents
        const response = await accountApi.get(
          `/fahrschule/booking-requests/student-eligibility/${student.id}`
        );

        const responseData = response.data as StudentEligibilityResponse;
        const data = responseData.data;

        // Check if student can book
        if (!data.can_book) {
          // Show error modal with the reason
          setErrorMessage(
            data.cannot_book_reason || t('eligibility.cannotBook')
          );
          return;
        }

        // Student passed all checks - select them
        const selected: SelectedStudent = {
          id: student.id,
          firstName: student.first_name,
          lastName: student.last_name,
          imageUrl: student.image?.url,
          classes: student.classes?.map((cls) => ({
            id: cls.id,
            name: cls.name,
            category: cls.category,
          })),
          // Include branch data for default pickup location
          branch: student.branch
            ? {
                address: student.branch.address,
                city: student.branch.city,
                postcode: student.branch.postcode,
              }
            : undefined,
        };
        setStudent(selected);
      } catch (error) {
        // Log error but still allow selection (graceful degradation)
        console.error('Error checking student eligibility:', error);
        // Still select the student - API errors shouldn't block
        const selected: SelectedStudent = {
          id: student.id,
          firstName: student.first_name,
          lastName: student.last_name,
          imageUrl: student.image?.url,
          classes: student.classes?.map((cls) => ({
            id: cls.id,
            name: cls.name,
            category: cls.category,
          })),
          branch: student.branch
            ? {
                address: student.branch.address,
                city: student.branch.city,
                postcode: student.branch.postcode,
              }
            : undefined,
        };
        setStudent(selected);
      } finally {
        setCheckingStudentId(null);
      }
    },
    [studentEligibilities, checkingStudentId, setStudent, t]
  );

  // Loading state - we could add a prop for this if needed
  const isLoading = false;

  return (
    <SimpleBar className="h-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6 text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('student.title')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{t('student.subtitle')}</p>
        </div>

        {/* Search */}
        {students.length > 5 && (
          <div className="mb-4">
            <Input
              type="text"
              placeholder={t('student.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-400" />}
              clearable
              onClear={() => setSearchTerm('')}
              className="w-full"
            />
          </div>
        )}

        {/* Count */}
        {students.length > 0 && !isLoading && (
          <p className="mb-3 text-sm text-gray-500">
            {searchTerm.trim()
              ? t('student.showingFiltered', {
                  count: sortedStudents.length,
                  total: students.length,
                })
              : t('student.showingAll', { count: students.length })}
          </p>
        )}

        {/* Students list */}
        {isLoading ? (
          <StudentSkeleton />
        ) : students.length === 0 ? (
          <EmptyStudents />
        ) : sortedStudents.length === 0 ? (
          <NoSearchResults searchTerm={searchTerm} />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-3"
          >
            {sortedStudents.map((student) => {
              const eligibility = studentEligibilities.get(student.id) || {
                canSelect: true,
                issues: [],
              };
              return (
                <StudentCard
                  key={student.id}
                  student={student}
                  isSelected={selectedStudent?.id === student.id}
                  isChecking={checkingStudentId === student.id}
                  onSelect={() => handleStudentSelect(student)}
                  eligibility={eligibility}
                />
              );
            })}
          </motion.div>
        )}
      </div>
    </SimpleBar>
  );
}
