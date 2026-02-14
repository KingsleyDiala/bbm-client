'use client';

/**
 * BookingWizard - Multi-Step Booking Container
 *
 * Main container component for the booking wizard.
 * Manages step navigation, animations, and state coordination.
 */

import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { LiaTimesSolid } from 'react-icons/lia';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { TStudent, TInstructor } from 'store/fs-manager/types';
import cn from '@/utils/class-names';

// Store
import {
  bookingStepAtom,
  bookingDirectionAtom,
  bookingResultAtom,
  resetBookingAtom,
  setClassAtom,
  BookingStep,
} from '@/store/booking';

// Hooks
import { useBookingEligibility } from '@/hooks/api/booking';

// Components
import BookingProgress from './BookingProgress';
import EligibilityBlocker from './EligibilityBlocker';
import LessonTypeStep from './steps/LessonTypeStep';
import InstructorStep from './steps/InstructorStep';
import DateTimeStep from './steps/DateTimeStep';
import AppointmentOptionsStep from './steps/AppointmentOptionsStep';
import ConfirmationStep from './steps/ConfirmationStep';

// Animations
import { getStepVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface BookingWizardProps {
  /** Student to book for */
  student: TStudent;
  /** Pre-selected instructor (optional) */
  instructor?: TInstructor;
  /** Close modal callback */
  onClose?: () => void;
  /** Success callback */
  onSuccess?: () => void;
  /** Custom class name */
  className?: string;
}

// ============================================================================
// Step Configuration
// ============================================================================

const STEP_ORDER: BookingStep[] = [
  'lesson-type',
  'instructor',
  'datetime',
  'confirm',
];

// ============================================================================
// Component
// ============================================================================

export default function BookingWizard({
  student,
  instructor,
  onClose,
  onSuccess,
  className,
}: BookingWizardProps) {
  const t = useTranslations('booking');

  // Atoms
  const [currentStep] = useAtom(bookingStepAtom);
  const [direction] = useAtom(bookingDirectionAtom);
  const resetBooking = useSetAtom(resetBookingAtom);
  const setClass = useSetAtom(setClassAtom);

  // Hooks
  const {
    canBook,
    issues,
    isLoading: isCheckingEligibility,
  } = useBookingEligibility(student.id, student);

  // Auto-select class if student has only one
  useEffect(() => {
    if (student.classes && student.classes.length === 1) {
      setClass({
        id: student.classes[0].id,
        name: student.classes[0].name,
        category: student.classes[0].category,
      });
    }
  }, [student.classes, setClass]);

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

  // Render current step
  const renderStep = () => {
    switch (currentStep) {
      case 'lesson-type':
        return <LessonTypeStep student={student} />;
      case 'instructor':
        return (
          <InstructorStep
            student={student}
            preSelectedInstructor={instructor}
          />
        );
      case 'datetime':
        return <DateTimeStep student={student} />;
      case 'options':
        return <AppointmentOptionsStep />;
      case 'confirm':
        return <ConfirmationStep student={student} />;
      default:
        return null;
    }
  };

  // Show eligibility blocker if needed
  if (!isCheckingEligibility && !canBook) {
    return <EligibilityBlocker issues={issues} onClose={handleClose} />;
  }

  return (
    <div
      className={cn(
        'flex min-h-[750px] w-full flex-col overflow-hidden rounded-2xl bg-gray-0',
        className
      )}
    >
      {/* Header row with title and close button */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('wizardTitle', {
            name: `${student.first_name} ${student.last_name}`,
          })}
        </h2>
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
          steps={STEP_ORDER}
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
