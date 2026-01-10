'use client';

/**
 * DateTimeStep - Step 3: Select Date & Time
 *
 * Third step in the booking wizard where users select:
 * 1. Date from calendar strip
 * 2. Time slot(s) from grid
 * 3. Vehicle
 */

import React, { useMemo, useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { PiArrowLeft, PiCar, PiInfo } from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';

import { TStudent } from 'store/fs-manager/types';
import {
  bookingStateAtom,
  selectedInstructorAtom,
  selectedDateAtom,
  selectedSlotAtom,
  selectedVehicleAtom,
  selectedProductAtom,
  initialCalendarSlotAtom,
  setDateAtom,
  setSlotAtom,
  setVehicleAtom,
  setStepAtom,
  confirmSlotSelectionAtom,
  clearInitialCalendarSlotAtom,
  SelectedSlot,
  SelectedVehicle,
} from '@/store/booking';
import { useAvailableSlots } from '@/hooks/api/booking';
import { QUERY_KEYS } from '@/config/query-config';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import {
  validateAndAdjustDuration,
  calculateEndTime,
} from '@/utils/duration-validation';

import CalendarStrip from '../CalendarStrip';
import TimeSlotGrid from '../TimeSlotGrid';
import { staggerContainer, cardVariants, fadeVariants } from '../animations';

// ============================================================================
// Types
// ============================================================================

interface DateTimeStepProps {
  student: TStudent;
}

// ============================================================================
// Vehicle Selector
// ============================================================================

interface VehicleSelectorProps {
  instructorId: string;
  selectedVehicle: SelectedVehicle | null;
  onSelect: (vehicle: SelectedVehicle) => void;
  selectedDate: string | null;
  selectedSlot: SelectedSlot | null;
}

function VehicleSelector({
  instructorId,
  selectedVehicle,
  onSelect,
  selectedDate,
  selectedSlot,
}: VehicleSelectorProps) {
  const t = useTranslations('booking');

  // Build ISO strings from selected date/slot for vehicle availability check
  const startIso = useMemo(() => {
    if (!selectedDate || !selectedSlot) return null;
    return `${selectedDate}T${selectedSlot.startTime}:00`;
  }, [selectedDate, selectedSlot]);

  const endIso = useMemo(() => {
    if (!selectedDate || !selectedSlot) return null;
    return `${selectedDate}T${selectedSlot.endTime}:00`;
  }, [selectedDate, selectedSlot]);

  // Fetch available vehicles
  const vehiclesQuery = useQuery({
    queryKey: [QUERY_KEYS.AVAILABLE_VEHICLES, instructorId, startIso, endIso],
    queryFn: async () => {
      if (!startIso || !endIso) return { data: [] };
      return instructorApi.getAvailableVehicles(instructorId, {
        start: startIso,
        end: endIso,
      });
    },
    enabled: !!startIso && !!endIso,
    staleTime: 15000, // 15 seconds
  });

  const vehicles = vehiclesQuery.data?.data || [];

  if (!selectedDate || !selectedSlot) {
    return null;
  }

  if (vehiclesQuery.isLoading) {
    return (
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">
          {t('datetime.selectVehicle')}
        </h3>
        <div className="flex gap-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-12 w-32 animate-pulse rounded-lg bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700">
        {t('datetime.noVehicles')}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700">
        {t('datetime.selectVehicle')}
      </h3>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="flex flex-wrap gap-2"
      >
        {vehicles.map((vehicle) => (
          <motion.button
            key={vehicle.id}
            type="button"
            variants={cardVariants}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect({ id: vehicle.id, name: vehicle.name })}
            className={cn(
              'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ease-in-out',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
              selectedVehicle?.id === vehicle.id
                ? 'bg-primary text-gray-0 dark:text-gray-700'
                : 'border border-gray-200 bg-gray-0 text-gray-700 hover:border-primary'
            )}
          >
            <PiCar className="h-4 w-4" />
            {vehicle.name}
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function DateTimeStep({ student: _student }: DateTimeStepProps) {
  const t = useTranslations('booking');

  // Atoms
  const [bookingState] = useAtom(bookingStateAtom);
  const [selectedInstructor] = useAtom(selectedInstructorAtom);
  const [selectedDate] = useAtom(selectedDateAtom);
  const [selectedSlot] = useAtom(selectedSlotAtom);
  const [selectedVehicle] = useAtom(selectedVehicleAtom);
  const [selectedProduct] = useAtom(selectedProductAtom);
  const [initialCalendarSlot] = useAtom(initialCalendarSlotAtom);
  const setDate = useSetAtom(setDateAtom);
  const setSlot = useSetAtom(setSlotAtom);
  const setVehicle = useSetAtom(setVehicleAtom);
  const setStep = useSetAtom(setStepAtom);
  const confirmSlotSelection = useSetAtom(confirmSlotSelectionAtom);
  const clearInitialCalendarSlot = useSetAtom(clearInitialCalendarSlotAtom);

  // Track duration adjustment info for user feedback
  const [durationAdjustment, setDurationAdjustment] = useState<{
    wasExtended: boolean;
    wasTruncated: boolean;
    originalDuration: number;
    adjustedDuration: number;
  } | null>(null);

  // Track if pre-fill has been applied (only do it once)
  const hasPrefilledRef = useRef(false);

  // Fetch available slots
  const {
    days,
    settings,
    isLoading: isLoadingSlots,
    getSlotsForDate,
  } = useAvailableSlots(selectedInstructor?.id, {
    enabled: !!selectedInstructor,
    days: 14,
  });

  // Get slots for selected date
  const slotsForDate = useMemo(() => {
    if (!selectedDate) return [];
    return getSlotsForDate(selectedDate);
  }, [selectedDate, getSlotsForDate]);

  // Pre-fill date and slot from initial calendar selection
  useEffect(() => {
    // Only pre-fill once when we have the initial slot and haven't applied it yet
    if (
      initialCalendarSlot &&
      !hasPrefilledRef.current &&
      !isLoadingSlots &&
      days.length > 0
    ) {
      hasPrefilledRef.current = true;

      // Set the date from calendar selection
      setDate(initialCalendarSlot.date);

      // Validate and adjust duration based on selected lesson type
      const validation = validateAndAdjustDuration(
        initialCalendarSlot.durationMins,
        selectedProduct?.category
      );

      // Calculate adjusted end time if duration was changed
      const adjustedEndTime =
        validation.wasExtended || validation.wasTruncated
          ? calculateEndTime(
              initialCalendarSlot.startTime,
              validation.adjustedDuration
            )
          : initialCalendarSlot.endTime;

      // Create the slot with potentially adjusted duration
      const prefillSlot: SelectedSlot = {
        date: initialCalendarSlot.date,
        startTime: initialCalendarSlot.startTime,
        endTime: adjustedEndTime,
        durationMins: validation.adjustedDuration,
        slotCount: Math.ceil(
          validation.adjustedDuration / (settings?.slot_duration_mins || 45)
        ),
        slotIds: [], // Will be populated when grid renders
      };

      setSlot(prefillSlot);

      // Store adjustment info for user feedback
      if (validation.wasExtended || validation.wasTruncated) {
        setDurationAdjustment({
          wasExtended: validation.wasExtended,
          wasTruncated: validation.wasTruncated,
          originalDuration: validation.originalDuration,
          adjustedDuration: validation.adjustedDuration,
        });
      }

      // Clear the initial slot after applying it
      clearInitialCalendarSlot();
    }
  }, [
    initialCalendarSlot,
    isLoadingSlots,
    days.length,
    selectedProduct?.category,
    settings?.slot_duration_mins,
    setDate,
    setSlot,
    clearInitialCalendarSlot,
  ]);

  // Auto-select first available date (only if no pre-fill)
  useEffect(() => {
    if (!selectedDate && !initialCalendarSlot && days.length > 0) {
      const firstAvailable = days.find((d) => d.hasAvailability);
      if (firstAvailable) {
        setDate(firstAvailable.date);
      }
    }
  }, [days, selectedDate, initialCalendarSlot, setDate]);

  // Check if can proceed
  const canProceed = !!selectedDate && !!selectedSlot && !!selectedVehicle;

  // Calculate default units based on pre-filled slot or selection
  const defaultUnits = useMemo(() => {
    const unitDuration = settings?.slot_duration_mins || 45;
    // If we have a selected slot, use its duration
    if (selectedSlot?.durationMins) {
      return Math.max(1, Math.round(selectedSlot.durationMins / unitDuration));
    }
    // If we have a duration adjustment from pre-fill, use that
    if (durationAdjustment?.adjustedDuration) {
      return Math.max(
        1,
        Math.round(durationAdjustment.adjustedDuration / unitDuration)
      );
    }
    // Default to 1 unit (changed from 2 to be more sensible default)
    return 1;
  }, [
    selectedSlot?.durationMins,
    durationAdjustment?.adjustedDuration,
    settings?.slot_duration_mins,
  ]);

  // Handle continue
  const handleContinue = () => {
    if (canProceed) {
      confirmSlotSelection();
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
        <button
          type="button"
          onClick={() =>
            setStep(
              bookingState.mode === 'instructor' ? 'lesson-type' : 'instructor'
            )
          }
          className="mb-2 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <PiArrowLeft className="h-4 w-4" />
          {t('back')}
        </button>

        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('datetime.title')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {selectedInstructor
              ? t('datetime.subtitleWithInstructor', {
                  name: `${selectedInstructor.firstName} ${selectedInstructor.lastName}`,
                })
              : t('datetime.subtitle')}
          </p>
        </div>
      </div>

      {/* Calendar Strip */}
      <div className="flex-shrink-0 border-b border-gray-200 py-4">
        <CalendarStrip
          days={days}
          selectedDate={selectedDate}
          onDateSelect={setDate}
          isLoading={isLoadingSlots}
        />
      </div>

      {/* Time Slots */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <SimpleBar className="h-full">
          <div className="space-y-6 p-6">
            {/* Duration adjustment notice */}
            {durationAdjustment && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  'flex items-start gap-3 rounded-lg p-3',
                  durationAdjustment.wasExtended
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-800 dark:text-amber-50'
                    : 'bg-blue-50 text-blue-800'
                )}
              >
                <PiInfo className="mt-0.5 h-5 w-5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium">
                    {durationAdjustment.wasExtended
                      ? t('datetime.durationExtended')
                      : t('datetime.durationTruncated')}
                  </p>
                  <p className="mt-0.5 opacity-80">
                    {t('datetime.durationAdjustedDetail', {
                      original: durationAdjustment.originalDuration,
                      adjusted: durationAdjustment.adjustedDuration,
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDurationAdjustment(null)}
                  className="ml-auto text-current opacity-60 hover:opacity-100"
                  aria-label={t('close')}
                >
                  ×
                </button>
              </motion.div>
            )}

            {/* Time slot grid */}
            <motion.div
              key={selectedDate || 'no-date'}
              variants={fadeVariants}
              initial="initial"
              animate="animate"
            >
              {selectedDate ? (
                <TimeSlotGrid
                  slots={slotsForDate}
                  selectedSlot={selectedSlot}
                  onSlotSelect={setSlot}
                  selectedDate={selectedDate}
                  isLoading={isLoadingSlots}
                  unitDuration={settings?.slot_duration_mins || 45}
                  defaultUnits={defaultUnits}
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="mt-2 text-gray-500">
                    {t('datetime.selectDate')}
                  </p>
                </div>
              )}
            </motion.div>

            {/* Vehicle selector */}
            {selectedInstructor && (
              <VehicleSelector
                instructorId={selectedInstructor.id}
                selectedVehicle={selectedVehicle}
                onSelect={setVehicle}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
              />
            )}
          </div>
        </SimpleBar>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4">
        <Button
          variant="solid"
          color="primary"
          className="w-full"
          disabled={!canProceed}
          onClick={handleContinue}
        >
          {t('datetime.continue')}
        </Button>
      </div>
    </div>
  );
}
