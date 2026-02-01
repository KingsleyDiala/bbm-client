'use client';

/**
 * VehicleBookingWizard - Multi-Step Booking Container for Vehicle Mode
 *
 * Booking wizard for when user clicks on a calendar slot in vehicle view.
 * The vehicle is pre-selected, so the flow starts with instructor selection.
 *
 * Flow: Instructor Selection → Student → Lesson Type → DateTime → Options → Confirm
 */

import React, { useEffect, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { LiaTimesSolid } from 'react-icons/lia';
import { PiCheck, PiCar, PiArrowLeft } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { Spinner } from '@heroui/react';
import { Avatar } from 'rizzui';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import type { TInstructor } from 'store/fs-manager/types';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// Store
import {
  bookingStepAtom,
  bookingDirectionAtom,
  bookingResultAtom,
  resetBookingAtom,
  initInstructorBookingAtom,
  selectedStudentAtom,
  stepOrderAtom,
  selectedVehicleAtom,
  setVehicleAtom,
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
import { getStepVariants, staggerContainer, cardVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface VehicleBookingWizardProps {
  /** Vehicle ID from the calendar selection */
  vehicleId: string;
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
// Instructor Card (for vehicle mode)
// ============================================================================

interface InstructorCardProps {
  instructor: TInstructor;
  isSelected: boolean;
  onSelect: () => void;
}

function InstructorCard({
  instructor,
  isSelected,
  onSelect,
}: InstructorCardProps) {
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
        {instructor.email && (
          <p className="mt-0.5 truncate text-sm text-gray-500">
            {instructor.email}
          </p>
        )}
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
// Instructor Selection Step (Phase 1)
// ============================================================================

interface InstructorSelectionStepProps {
  vehicle: TVehicle;
  onInstructorSelect: (instructor: TInstructor) => void;
  isLoading: boolean;
}

function InstructorSelectionStep({
  vehicle,
  onInstructorSelect,
  isLoading,
}: InstructorSelectionStepProps) {
  const t = useTranslations('booking');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const instructors = vehicle.driving_instructors || [];

  const handleSelect = async (instructor: TInstructor) => {
    setSelectedId(instructor.id);
    onInstructorSelect(instructor);
  };

  return (
    <SimpleBar className="h-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          {/* Vehicle info badge */}
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2">
            <PiCar className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-gray-700">
              {vehicle.name} ({vehicle.license_plate})
            </span>
          </div>

          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              {t('vehicle.selectInstructor')}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {t('vehicle.selectInstructorSubtitle')}
            </p>
          </div>
        </div>

        {/* Instructors list */}
        {instructors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="text-4xl">👨‍🏫</span>
            <p className="mt-2 text-gray-500">{t('vehicle.noInstructors')}</p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="space-y-3"
          >
            {instructors.map((instructor) => (
              <InstructorCard
                key={instructor.id}
                instructor={instructor}
                isSelected={selectedId === instructor.id}
                onSelect={() => handleSelect(instructor)}
              />
            ))}
          </motion.div>
        )}

        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-0/50">
            <Spinner size="lg" />
          </div>
        )}
      </div>
    </SimpleBar>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function VehicleBookingWizard({
  vehicleId,
  initialSlot,
  onClose,
  onSuccess,
  className,
}: VehicleBookingWizardProps) {
  const t = useTranslations('booking');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  // Local state for phase management
  const [phase, setPhase] = useState<
    'loading' | 'instructor-selection' | 'booking'
  >('loading');
  const [vehicle, setVehicle] = useState<TVehicle | null>(null);
  const [instructor, setInstructor] = useState<TInstructor | null>(null);
  const [isLoadingInstructor, setIsLoadingInstructor] = useState(false);

  // Atoms
  const [currentStep] = useAtom(bookingStepAtom);
  const [direction] = useAtom(bookingDirectionAtom);
  const [selectedStudent] = useAtom(selectedStudentAtom);
  const [stepOrder] = useAtom(stepOrderAtom);
  const [selectedVehicle] = useAtom(selectedVehicleAtom);
  const resetBooking = useSetAtom(resetBookingAtom);
  const initInstructorBooking = useSetAtom(initInstructorBookingAtom);
  const setVehicleInStore = useSetAtom(setVehicleAtom);

  // Fetch vehicle data on mount
  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        const response = await vehicleApi.getOne(vehicleId);
        setVehicle(response.data);
        setPhase('instructor-selection');
      } catch (error) {
        console.error('Failed to fetch vehicle:', error);
        showError(t('vehicle.fetchError'), { title: tCommon('error') });
        onClose?.();
      }
    };

    fetchVehicle();
  }, [vehicleId, t, tCommon, showError, onClose]);

  // Handle instructor selection
  const handleInstructorSelect = useCallback(
    async (selectedInstructor: TInstructor) => {
      setIsLoadingInstructor(true);

      try {
        // Fetch full instructor data with students
        const response = await instructorApi.fetch(selectedInstructor.id);
        const fullInstructor = response.data as TInstructor;

        setInstructor(fullInstructor);

        // Initialize booking state with the selected instructor
        initInstructorBooking(
          {
            id: fullInstructor.id,
            firstName: fullInstructor.first_name,
            lastName: fullInstructor.last_name,
            imageUrl: fullInstructor.image?.url,
          },
          initialSlot
        );

        // Pre-select the vehicle in the booking state
        if (vehicle) {
          setVehicleInStore({
            id: vehicle.id,
            name: vehicle.name,
            licensePlate: vehicle.license_plate,
          });
        }

        // Move to booking phase
        setPhase('booking');
      } catch (error) {
        console.error('Failed to fetch instructor:', error);
        showError(t('vehicle.instructorFetchError'), {
          title: tCommon('error'),
        });
      } finally {
        setIsLoadingInstructor(false);
      }
    },
    [
      initInstructorBooking,
      initialSlot,
      vehicle,
      setVehicleInStore,
      t,
      tCommon,
      showError,
    ]
  );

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

  // Handle going back to instructor selection
  const handleBackToInstructorSelection = useCallback(() => {
    resetBooking();
    setInstructor(null);
    setPhase('instructor-selection');
  }, [resetBooking]);

  // Handle success
  const handleSuccess = useCallback(() => {
    onSuccess?.();
    handleClose();
  }, [onSuccess, handleClose]);

  // Watch for booking result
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

  // Build mock student object for steps that need it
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

  // Render current step for booking phase
  const renderStep = () => {
    if (!instructor) return null;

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

  // Get title based on phase and state
  const getTitle = () => {
    if (phase === 'instructor-selection') {
      return t('vehicle.title');
    }
    if (selectedStudent) {
      return t('wizardTitle', {
        name: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
      });
    }
    return t('student.title');
  };

  // Loading phase
  if (phase === 'loading') {
    return (
      <div
        className={cn(
          'flex min-h-[750px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gray-0',
          className
        )}
      >
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500">{t('vehicle.loading')}</p>
      </div>
    );
  }

  // Instructor selection phase
  if (phase === 'instructor-selection' && vehicle) {
    return (
      <div
        className={cn(
          'flex min-h-[750px] w-full flex-col overflow-hidden rounded-2xl bg-gray-0',
          className
        )}
      >
        {/* Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-lg font-semibold text-gray-900">{getTitle()}</h2>
          <Button
            variant="text"
            className="text-gray-400 hover:text-gray-600"
            onClick={handleClose}
            title={t('close')}
          >
            <LiaTimesSolid className="h-5 w-5" />
          </Button>
        </div>

        {/* Instructor selection content */}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <InstructorSelectionStep
            vehicle={vehicle}
            onInstructorSelect={handleInstructorSelect}
            isLoading={isLoadingInstructor}
          />
        </div>
      </div>
    );
  }

  // Booking phase (same as InstructorBookingWizard)
  return (
    <div
      className={cn(
        'flex min-h-[750px] w-full flex-col overflow-hidden rounded-2xl bg-gray-0',
        className
      )}
    >
      {/* Header row with title and close button */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          {/* Back to instructor selection button - only show on first step */}
          {currentStep === 'student' && (
            <Button
              variant="text"
              className="text-gray-500 hover:text-gray-700"
              onClick={handleBackToInstructorSelection}
              title={t('vehicle.changeInstructor')}
            >
              <PiArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <h2 className="text-lg font-semibold text-gray-900">{getTitle()}</h2>
          {/* Show pre-selected vehicle badge */}
          {selectedVehicle && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              <PiCar className="h-3 w-3" />
              {selectedVehicle.name}
            </span>
          )}
        </div>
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
