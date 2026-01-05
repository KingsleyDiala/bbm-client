'use client';

/**
 * InstructorBookingWizard - Multi-Step Booking Container for Instructors
 *
 * Booking wizard for instructors to create lessons for their students.
 * The instructor is pre-selected, so the flow starts with student selection.
 *
 * Flow: Student → Lesson Type → DateTime → Confirm
 */

import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { TInstructor } from 'store/fs-manager/types';
import cn from '@/utils/class-names';

// Store
import {
  bookingStepAtom,
  bookingDirectionAtom,
  bookingResultAtom,
  resetBookingAtom,
  initInstructorBookingAtom,
  selectedStudentAtom,
  stepOrderAtom,
  InitialSlotInput,
} from '@/store/booking';

// Components
import BookingProgress from './BookingProgress';
import StudentStep from './steps/StudentStep';
import LessonTypeStep from './steps/LessonTypeStep';
import DateTimeStep from './steps/DateTimeStep';
import AppointmentOptionsStep from './steps/AppointmentOptionsStep';
import ConfirmationStep from './steps/ConfirmationStep';

// Animations
import { getStepVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface InstructorBookingWizardProps {
  /** Instructor who is creating the booking */
  instructor: TInstructor;
  /** Initial time slot from calendar selection (optional) */
  initialSlot?: InitialSlotInput;
  /** Close modal callback */
  onClose?: () => void;
  /** Success callback */
  onSuccess?: () => void;
  /** Custom class name */
  className?: string;
}

// ============================================================================
// Component
// ============================================================================

export default function InstructorBookingWizard({
  instructor,
  initialSlot,
  onClose,
  onSuccess,
  className,
}: InstructorBookingWizardProps) {
  const t = useTranslations('booking');

  // Atoms
  const [currentStep] = useAtom(bookingStepAtom);
  const [direction] = useAtom(bookingDirectionAtom);
  const [selectedStudent] = useAtom(selectedStudentAtom);
  const [stepOrder] = useAtom(stepOrderAtom);
  const resetBooking = useSetAtom(resetBookingAtom);
  const initInstructorBooking = useSetAtom(initInstructorBookingAtom);

  // Initialize booking state in instructor mode on mount
  // Pass initialSlot if provided (from calendar selection)
  useEffect(() => {
    initInstructorBooking(
      {
        id: instructor.id,
        firstName: instructor.first_name,
        lastName: instructor.last_name,
        imageUrl: instructor.image?.url,
      },
      initialSlot
    );
  }, [instructor, initialSlot, initInstructorBooking]);

  // Reset booking state on unmount
  useEffect(() => {
    return () => {
      resetBooking();
    };
  }, [resetBooking]);

  // Handle close
  const handleClose = useCallback(() => {
    resetBooking();
    onClose?.();
  }, [resetBooking, onClose]);

  // Handle success - close wizard and trigger callback
  const handleSuccess = useCallback(() => {
    onSuccess?.();
    handleClose();
  }, [onSuccess, handleClose]);

  // Watch for booking result and close on success
  const [bookingResult] = useAtom(bookingResultAtom);
  useEffect(() => {
    if (bookingResult) {
      handleSuccess();
    }
  }, [bookingResult, handleSuccess]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  // Get step variants based on direction
  const stepVariants = getStepVariants(direction);

  // Build a mock student object from selectedStudent for components that need it
  // This is needed because LessonTypeStep, DateTimeStep, ConfirmationStep expect a TStudent
  const mockStudent = selectedStudent
    ? {
        id: selectedStudent.id,
        first_name: selectedStudent.firstName,
        last_name: selectedStudent.lastName,
        image: selectedStudent.imageUrl
          ? { url: selectedStudent.imageUrl }
          : undefined,
        classes:
          selectedStudent.classes?.map((cls) => ({
            id: cls.id,
            name: cls.name,
            category: cls.category || '',
          })) || [],
        // Include branch for default pickup location
        branch: selectedStudent.branch
          ? {
              id: '',
              name: '',
              address: selectedStudent.branch.address,
              city: selectedStudent.branch.city,
              postcode: selectedStudent.branch.postcode,
              country: '',
              is_active: true,
              created_at: new Date(),
            }
          : undefined,
        // Required fields with defaults
        middle_name: '',
        gender: '',
        birthday: '',
        email: '',
        telephone: '',
        address: '',
        city: '',
        postcode: '',
        price_list_id: '',
        issue_type: '',
        balance: 0,
        booking_restricted: false,
        restriction_reason: null,
        credit_limit: null,
        created_at: '',
        credit_transactions: [],
        class: '',
        tests: [],
      }
    : null;

  // Render current step
  const renderStep = () => {
    switch (currentStep) {
      case 'student':
        return <StudentStep instructor={instructor} />;
      case 'lesson-type':
        if (!mockStudent) return null;
        return <LessonTypeStep student={mockStudent as any} />;
      case 'datetime':
        if (!mockStudent) return null;
        return <DateTimeStep student={mockStudent as any} />;
      case 'options':
        return <AppointmentOptionsStep />;
      case 'confirm':
        if (!mockStudent) return null;
        return <ConfirmationStep student={mockStudent as any} />;
      default:
        return null;
    }
  };

  // Get title based on whether a student is selected
  const wizardTitle = selectedStudent
    ? t('wizardTitle', {
        name: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
      })
    : t('student.title');

  return (
    <div
      className={cn(
        'flex min-h-[750px] w-full flex-col overflow-hidden rounded-2xl bg-gray-0',
        className
      )}
    >
      {/* Header row with title and close button */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 px-6 pb-4">
        <h2 className="text-lg font-semibold text-gray-900">{wizardTitle}</h2>
        <Button
          variant="text"
          className="text-gray-400 hover:text-gray-600"
          onClick={handleClose}
          title={t('close')}
        >
          <LiaTimesSolid className="h-5 w-5" />
        </Button>
      </div>

      {/* Progress indicator row */}
      <div className="flex flex-shrink-0 items-center justify-center border-b border-gray-200 px-6 pb-6 pt-2">
        <BookingProgress
          currentStep={currentStep}
          steps={stepOrder}
          className="w-full max-w-2xl"
        />
      </div>

      {/* Body - Animated step content */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            variants={stepVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute inset-0 overflow-auto"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
