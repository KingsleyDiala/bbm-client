'use client';

/**
 * BookingProgress - Step Progress Indicator
 *
 * Visual indicator showing the current step in the booking wizard.
 * Supports click navigation to completed steps.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { PiCheck } from 'react-icons/pi';
import cn from '@/utils/class-names';

import { setStepAtom, BookingStep } from '@/store/booking';
import { stepDotVariants, stepConnectorVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface BookingProgressProps {
  /** Current step */
  currentStep: BookingStep;
  /** All steps to show */
  steps: BookingStep[];
  /** Custom class name */
  className?: string;
}

// ============================================================================
// Step Labels
// ============================================================================

const STEP_LABELS: Record<BookingStep, string> = {
  student: 'progress.student',
  'lesson-type': 'progress.lessonType',
  instructor: 'progress.instructor',
  datetime: 'progress.dateTime',
  options: 'progress.options',
  confirm: 'progress.confirm',
};

// ============================================================================
// Component
// ============================================================================

export default function BookingProgress({
  currentStep,
  steps,
  className,
}: BookingProgressProps) {
  const t = useTranslations('booking');
  const setStep = useSetAtom(setStepAtom);

  const currentIndex = steps.indexOf(currentStep);

  const handleStepClick = (step: BookingStep, index: number) => {
    // Only allow clicking on completed steps (before current)
    if (index < currentIndex) {
      setStep(step);
    }
  };

  return (
    <div className={cn('flex items-center', className)}>
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isClickable = isCompleted;

        return (
          <React.Fragment key={step}>
            {/* Step dot */}
            <button
              type="button"
              onClick={() => handleStepClick(step, index)}
              disabled={!isClickable}
              className={cn(
                'relative flex items-center justify-center transition-colors',
                isClickable && 'cursor-pointer hover:opacity-80',
                !isClickable && 'cursor-default'
              )}
              title={
                isClickable
                  ? t('progress.goBack', { step: t(STEP_LABELS[step]) })
                  : undefined
              }
            >
              <motion.div
                variants={stepDotVariants}
                initial="inactive"
                animate={
                  isCompleted ? 'completed' : isCurrent ? 'active' : 'inactive'
                }
                className={cn(
                  'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors',
                  isCompleted && 'bg-primary text-gray-0',
                  isCurrent && 'bg-primary text-gray-0 ring-2 ring-primary/30',
                  !isCompleted && !isCurrent && 'bg-gray-200 text-gray-500'
                )}
              >
                {isCompleted ? (
                  <PiCheck className="h-4 w-4 dark:text-gray-800" />
                ) : (
                  <span className="dark:text-gray-800">{index + 1}</span>
                )}
              </motion.div>

              {/* Step label (hidden on mobile) */}
              <span
                className={cn(
                  'absolute -bottom-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-xs md:block',
                  isCurrent && 'font-medium text-primary',
                  !isCurrent && 'text-gray-500'
                )}
              >
                {t(STEP_LABELS[step])}
              </span>
            </button>

            {/* Connector line */}
            {index < steps.length - 1 && (
              <div className="relative mx-2 h-0.5 flex-1 bg-gray-200 md:mx-4">
                <motion.div
                  variants={stepConnectorVariants}
                  initial="inactive"
                  animate={index < currentIndex ? 'active' : 'inactive'}
                  className="absolute inset-0 origin-left bg-primary"
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ============================================================================
// Compact Version for Mobile
// ============================================================================

interface CompactProgressProps {
  currentStep: number;
  totalSteps: number;
  className?: string;
}

export function CompactProgress({
  currentStep,
  totalSteps,
  className,
}: CompactProgressProps) {
  const t = useTranslations('booking');

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="text-sm font-medium text-primary">
        {t('progress.step', { current: currentStep, total: totalSteps })}
      </span>
      <div className="flex gap-1">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-1.5 w-6 rounded-full transition-colors',
              index < currentStep ? 'bg-primary' : 'bg-gray-200'
            )}
          />
        ))}
      </div>
    </div>
  );
}
