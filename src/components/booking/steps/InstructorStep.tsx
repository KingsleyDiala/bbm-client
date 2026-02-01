'use client';

/**
 * InstructorStep - Step 2: Select Instructor
 *
 * Second step in the booking wizard where users select an instructor.
 * Shows availability counts and auto-approve indicators.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { PiCheck, PiCalendarBlank, PiArrowLeft } from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { Avatar } from 'rizzui';

import { TStudent, TInstructor } from 'store/fs-manager/types';
import {
  selectedInstructorAtom,
  setInstructorAtom,
  setStepAtom,
  SelectedInstructor,
} from '@/store/booking';
import { useInstructorAvailabilityCounts } from '@/hooks/api/booking';
import { staggerContainer, cardVariants } from '../animations';

// ============================================================================
// Types
// ============================================================================

interface InstructorStepProps {
  student: TStudent;
  preSelectedInstructor?: TInstructor;
}

// ============================================================================
// Instructor Card
// ============================================================================

interface InstructorCardProps {
  instructor: TInstructor;
  availableSlots: number;
  isSelected: boolean;
  onSelect: () => void;
}

function InstructorCard({
  instructor,
  availableSlots,
  isSelected,
  onSelect,
}: InstructorCardProps) {
  const t = useTranslations('booking');

  const fullName = `${instructor.first_name} ${instructor.last_name}`;

  return (
    <motion.button
      type="button"
      variants={cardVariants}
      whileTap={{ scale: 0.99 }}
      onClick={onSelect}
      className={cn(
        'relative flex w-full items-center gap-4 rounded-xl p-4 text-left transition-all duration-200 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        isSelected
          ? 'border-2 border-primary bg-primary/5 shadow-sm'
          : 'border border-gray-200 bg-gray-0 hover:border-primary'
      )}
    >
      {/* Avatar */}
      <Avatar
        name={fullName}
        src={instructor.image?.url}
        size="lg"
        className="flex-shrink-0"
      />

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-medium text-gray-900">{fullName}</h4>
        <div className="mt-1 flex items-center gap-2">
          {/* Availability badge */}
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
              availableSlots > 10
                ? 'bg-green-100 text-green-700'
                : availableSlots > 5
                ? 'bg-yellow-100 text-yellow-700'
                : availableSlots > 0
                ? 'bg-red-100 text-red-700'
                : 'bg-gray-100 text-gray-500'
            )}
          >
            <PiCalendarBlank className="h-3 w-3" />
            {availableSlots > 0
              ? t('instructor.slotsAvailable', { count: availableSlots })
              : t('instructor.noSlots')}
          </span>
        </div>
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-gray-0"
        >
          <PiCheck className="h-5 w-5" />
        </motion.div>
      )}
    </motion.button>
  );
}

// ============================================================================
// Loading Skeleton
// ============================================================================

function InstructorSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-200 p-4"
        >
          <div className="h-12 w-12 rounded-full bg-gray-200" />
          <div className="flex-1">
            <div className="h-5 w-32 rounded bg-gray-200" />
            <div className="mt-2 h-4 w-24 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function InstructorStep({
  student,
  preSelectedInstructor,
}: InstructorStepProps) {
  const t = useTranslations('booking');

  // Atoms
  const [selectedInstructor] = useAtom(selectedInstructorAtom);
  const setInstructor = useSetAtom(setInstructorAtom);
  const setStep = useSetAtom(setStepAtom);

  // Get instructors
  const instructors = student.driving_instructors || [];
  const instructorIds = instructors.map((i) => i.id);

  // Fetch availability counts
  const { counts, isLoading } = useInstructorAvailabilityCounts(instructorIds);

  // Handle instructor selection
  const handleInstructorSelect = (instructor: TInstructor) => {
    const selected: SelectedInstructor = {
      id: instructor.id,
      firstName: instructor.first_name,
      lastName: instructor.last_name,
      imageUrl: instructor.image?.url,
    };
    setInstructor(selected);
  };

  // Auto-select if pre-selected instructor
  React.useEffect(() => {
    if (preSelectedInstructor && !selectedInstructor) {
      handleInstructorSelect(preSelectedInstructor);
    }
  }, [preSelectedInstructor]);

  return (
    <SimpleBar className="h-full">
      <div className="p-6">
        {/* Header with back button */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => setStep('lesson-type')}
            className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <PiArrowLeft className="h-4 w-4" />
            {t('back')}
          </button>

          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              {t('instructor.title')}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {t('instructor.subtitle')}
            </p>
          </div>
        </div>

        {/* Instructors list */}
        {isLoading ? (
          <InstructorSkeleton />
        ) : instructors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="text-4xl">👨‍🏫</span>
            <p className="mt-2 text-gray-500">
              {t('instructor.noInstructors')}
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-3"
          >
            {instructors.map((instructor) => {
              const count = counts.get(instructor.id);
              return (
                <InstructorCard
                  key={instructor.id}
                  instructor={instructor}
                  availableSlots={count?.availableSlots ?? 0}
                  isSelected={selectedInstructor?.id === instructor.id}
                  onSelect={() => handleInstructorSelect(instructor)}
                />
              );
            })}
          </motion.div>
        )}
      </div>
    </SimpleBar>
  );
}
