'use client';

/**
 * TimeSlotGrid - Time Slot Selection Component
 *
 * Grid of time slots with unit selector (1, 2, 3 units).
 * When a slot is clicked, automatically selects consecutive slots
 * based on the selected unit count.
 */

import React, {
  useMemo,
  useCallback,
  useState,
  useEffect,
  useRef,
} from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';

import { TimeSlot, SelectedSlot } from '@/store/booking';
import { slotGridVariants, slotVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface TimeSlotGridProps {
  /** Available time slots */
  slots: TimeSlot[];
  /** Currently selected slot(s) */
  selectedSlot: SelectedSlot | null;
  /** Slot selection handler */
  onSlotSelect: (slot: SelectedSlot | null) => void;
  /** Custom class name */
  className?: string;
  /** Whether data is loading */
  isLoading?: boolean;
  /** Selected date for context */
  selectedDate: string;
  /** Unit duration in minutes (default: 45) */
  unitDuration?: number;
  /** Default number of units to select */
  defaultUnits?: number;
}

// ============================================================================
// Unit Selector Component
// ============================================================================

interface UnitSelectorProps {
  selectedUnits: number;
  onUnitsChange: (units: number) => void;
  unitDuration: number;
  maxUnits?: number;
}

function UnitSelector({
  selectedUnits,
  onUnitsChange,
  unitDuration,
  maxUnits = 3,
}: UnitSelectorProps) {
  const t = useTranslations('booking');

  return (
    <div className="mb-4">
      <h4 className="mb-2 text-sm font-medium text-gray-700">
        {t('slots.selectUnits')}
      </h4>
      <div className="flex gap-2">
        {Array.from({ length: maxUnits }, (_, i) => i + 1).map((units) => {
          const duration = units * unitDuration;
          return (
            <motion.button
              key={units}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => onUnitsChange(units)}
              className={cn(
                'flex flex-col items-center rounded-lg px-4 py-2 transition-all duration-200 ease-in-out',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                selectedUnits === units
                  ? 'border-2 border-primary bg-primary text-gray-0'
                  : 'border border-gray-200 bg-gray-0 text-gray-700 hover:border-primary'
              )}
            >
              <span className="text-lg font-semibold dark:text-gray-700">
                {units}
              </span>
              <span
                className={cn(
                  'text-xs',
                  selectedUnits === units
                    ? 'text-gray-0/80 dark:text-gray-700'
                    : 'text-gray-500'
                )}
              >
                {duration} {t('slots.minutes')}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Find consecutive available slots starting from a given slot
 */
function findConsecutiveSlots(
  startSlot: TimeSlot,
  allSlots: TimeSlot[],
  requiredCount: number
): TimeSlot[] {
  const startIndex = allSlots.findIndex((s) => s.id === startSlot.id);
  if (startIndex === -1) return [];

  const result: TimeSlot[] = [];

  // Collect consecutive available slots
  for (
    let i = startIndex;
    i < allSlots.length && result.length < requiredCount;
    i++
  ) {
    const slot = allSlots[i];

    // Check if slot is available
    if (!slot.isAvailable) break;

    // Check if consecutive in time (except for first slot)
    if (result.length > 0) {
      const prevSlot = result[result.length - 1];
      if (prevSlot.endTime !== slot.startTime) break;
    }

    result.push(slot);
  }

  return result;
}

/**
 * Calculate how many consecutive slots are needed for the given units and duration
 */
function calculateRequiredSlots(
  units: number,
  unitDuration: number,
  slotDuration: number
): number {
  const totalMinutes = units * unitDuration;
  return Math.ceil(totalMinutes / slotDuration);
}

/**
 * Get slot duration from slots array
 */
function getSlotDuration(slots: TimeSlot[]): number {
  if (slots.length === 0) return 15;
  const slot = slots[0];
  const [startH, startM] = slot.startTime.split(':').map(Number);
  const [endH, endM] = slot.endTime.split(':').map(Number);
  return endH * 60 + endM - (startH * 60 + startM);
}

/**
 * Get slot position in selection (for styling)
 */
function getSlotPosition(
  slot: TimeSlot,
  selectedSlot: SelectedSlot | null,
  allSlots: TimeSlot[]
): 'single' | 'start' | 'middle' | 'end' | null {
  if (!selectedSlot || !selectedSlot.slotIds.includes(slot.id)) return null;
  if (selectedSlot.slotIds.length === 1) return 'single';

  const indices = selectedSlot.slotIds.map((id) =>
    allSlots.findIndex((s) => s.id === id)
  );
  const minIndex = Math.min(...indices);
  const maxIndex = Math.max(...indices);
  const slotIndex = allSlots.findIndex((s) => s.id === slot.id);

  if (slotIndex === minIndex) return 'start';
  if (slotIndex === maxIndex) return 'end';
  return 'middle';
}

// ============================================================================
// Slot Cell Component
// ============================================================================

interface SlotCellProps {
  slot: TimeSlot;
  isSelected: boolean;
  position: 'single' | 'start' | 'middle' | 'end' | null;
  canSelect: boolean;
  onSelect: () => void;
}

function SlotCell({
  slot,
  isSelected,
  position,
  canSelect,
  onSelect,
}: SlotCellProps) {
  const t = useTranslations('booking');

  const isDisabled = !slot.isAvailable;
  const isInteractive = !isDisabled && canSelect;

  // Get reason text for disabled slots
  const reasonText = slot.blockedReason
    ? t(`slots.blocked.${slot.blockedReason}`)
    : t('slots.unavailable');

  return (
    <motion.button
      type="button"
      variants={slotVariants}
      initial="initial"
      animate={isSelected ? 'selected' : isDisabled ? 'disabled' : 'animate'}
      whileTap={isInteractive ? 'tap' : undefined}
      onClick={onSelect}
      disabled={!isInteractive}
      className={cn(
        'relative flex flex-col items-center justify-center gap-0.5 px-3 py-3 transition-all duration-200 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        // Shape based on position
        !isSelected && 'rounded-lg',
        position === 'single' && 'rounded-lg',
        position === 'start' && 'rounded-l-lg rounded-r-none',
        position === 'middle' && 'rounded-none',
        position === 'end' && 'rounded-l-none rounded-r-lg',
        // Colors
        isSelected && 'bg-primary text-gray-0 dark:text-gray-700',
        !isSelected &&
          !isDisabled &&
          'bg-gray-50 hover:border hover:border-primary',
        isDisabled && 'cursor-not-allowed bg-gray-100 text-gray-400'
      )}
      title={isDisabled ? reasonText : undefined}
    >
      {/* Time display */}
      <span className={cn('text-sm font-medium', isDisabled && 'line-through')}>
        {slot.startTime}
      </span>
      <span
        className={cn(
          'text-xs',
          isSelected ? 'text-gray-0/80 dark:text-gray-700' : 'text-gray-500',
          isDisabled && 'text-gray-400'
        )}
      >
        {slot.endTime}
      </span>

      {/* Blocked indicator */}
      {isDisabled && slot.blockedReason && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-300 text-xs">
          {slot.blockedReason === 'already_booked' && '📅'}
          {slot.blockedReason === 'past' && '⏰'}
          {slot.blockedReason === 'conflict' && '⚠️'}
        </span>
      )}
    </motion.button>
  );
}

// ============================================================================
// Skeleton Component
// ============================================================================

function TimeSlotGridSkeleton() {
  return (
    <div className="space-y-4">
      {/* Unit selector skeleton */}
      <div>
        <div className="mb-2 h-5 w-24 rounded bg-gray-200" />
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse flex-col items-center rounded-lg border border-gray-200 px-4 py-2"
            >
              <div className="h-6 w-4 rounded bg-gray-200" />
              <div className="mt-1 h-4 w-12 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
      {/* Slots grid skeleton */}
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="flex animate-pulse flex-col items-center justify-center gap-0.5 rounded-lg bg-gray-100 px-3 py-3"
          >
            <div className="h-4 w-10 rounded bg-gray-200" />
            <div className="h-3 w-8 rounded bg-gray-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function TimeSlotGrid({
  slots,
  selectedSlot,
  onSlotSelect,
  className,
  isLoading = false,
  selectedDate,
  unitDuration = 45,
  defaultUnits = 2,
}: TimeSlotGridProps) {
  const t = useTranslations('booking');

  // State for selected units - initialize from defaultUnits prop
  const [selectedUnits, setSelectedUnits] = useState(defaultUnits);

  // Track previous units to detect actual unit changes (prevents infinite loop)
  const prevUnitsRef = useRef(selectedUnits);

  // Track the last handled pre-fill key to avoid re-processing
  const lastHandledPrefillRef = useRef<string | null>(null);

  // Sync selectedUnits with defaultUnits prop when it changes
  useEffect(() => {
    if (defaultUnits !== prevUnitsRef.current) {
      setSelectedUnits(defaultUnits);
      prevUnitsRef.current = defaultUnits;
    }
  }, [defaultUnits]);

  // Get the duration of each slot (typically 15 minutes)
  const slotDuration = useMemo(() => getSlotDuration(slots), [slots]);

  // Handle pre-filled selectedSlot with empty slotIds (from calendar selection)
  // We need to find the matching slots and populate slotIds for visual selection
  useEffect(() => {
    // Skip if no selectedSlot or if slotIds are already populated
    if (
      !selectedSlot ||
      selectedSlot.slotIds.length > 0 ||
      !selectedSlot.startTime
    ) {
      return;
    }

    // Skip if slots haven't loaded yet
    if (slots.length === 0) {
      return;
    }

    // Create a unique key for this pre-fill attempt
    const prefillKey = `${selectedDate}-${selectedSlot.startTime}-${selectedSlot.durationMins}`;

    // Skip if we've already handled this exact selection
    if (lastHandledPrefillRef.current === prefillKey) {
      return;
    }

    // Find the starting slot - try exact match first (must be available)
    let startSlot = slots.find(
      (s) => s.startTime === selectedSlot.startTime && s.isAvailable
    );

    // If no exact match or exact match is unavailable, try parsing times and finding closest available
    if (!startSlot) {
      const [targetH, targetM] = selectedSlot.startTime.split(':').map(Number);
      const targetMinutes = targetH * 60 + targetM;

      // Find the slot with the closest start time that's at or before target
      let closestSlot: TimeSlot | null = null;
      let closestDiff = Infinity;

      for (const slot of slots) {
        if (!slot.isAvailable) continue;
        const [slotH, slotM] = slot.startTime.split(':').map(Number);
        const slotMinutes = slotH * 60 + slotM;
        const diff = Math.abs(slotMinutes - targetMinutes);

        if (diff < closestDiff) {
          closestDiff = diff;
          closestSlot = slot;
        }
      }

      // Only use closest if within 15 minutes (one slot duration)
      if (closestSlot && closestDiff <= 15) {
        startSlot = closestSlot;
      }
    }

    if (!startSlot) {
      // No suitable slot found - mark as handled to prevent retry loops
      lastHandledPrefillRef.current = prefillKey;
      return;
    }

    // Mark as handled
    lastHandledPrefillRef.current = prefillKey;

    // Calculate how many slots we need based on the pre-filled duration
    const neededSlots = Math.ceil(selectedSlot.durationMins / slotDuration);

    // Find consecutive slots from the start
    const consecutiveSlots = findConsecutiveSlots(
      startSlot,
      slots,
      neededSlots
    );

    if (consecutiveSlots.length > 0) {
      // Update the selection with proper slotIds
      const slotIds = consecutiveSlots.map((s) => s.id);
      const startTime = consecutiveSlots[0].startTime;
      const endTime = consecutiveSlots[consecutiveSlots.length - 1].endTime;
      const [startH, startM] = startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);
      const durationMins = endH * 60 + endM - (startH * 60 + startM);

      onSlotSelect({
        date: selectedDate,
        startTime,
        endTime,
        durationMins,
        slotCount: slotIds.length,
        slotIds,
      });
    }
  }, [selectedSlot, slots, slotDuration, selectedDate, onSlotSelect]);

  // Calculate how many slots are needed for selected units
  const requiredSlots = useMemo(
    () => calculateRequiredSlots(selectedUnits, unitDuration, slotDuration),
    [selectedUnits, unitDuration, slotDuration]
  );

  // When units change, adjust selection accordingly
  // Using ref to track previous value prevents infinite loop from dependency on selectedSlot
  useEffect(() => {
    // Only run when selectedUnits actually changes (not on every render)
    if (prevUnitsRef.current === selectedUnits) {
      return;
    }
    prevUnitsRef.current = selectedUnits;

    // Only adjust if there's an existing selection that doesn't match new unit count
    if (!selectedSlot || selectedSlot.slotIds.length === requiredSlots) {
      return;
    }

    // Try to re-select from the start of current selection
    if (selectedSlot.slotIds.length > 0) {
      const startSlotId = selectedSlot.slotIds[0];
      const startSlot = slots.find((s) => s.id === startSlotId);
      if (startSlot && startSlot.isAvailable) {
        const consecutiveSlots = findConsecutiveSlots(
          startSlot,
          slots,
          requiredSlots
        );
        if (consecutiveSlots.length === requiredSlots) {
          // Can re-select with new unit count
          const slotIds = consecutiveSlots.map((s) => s.id);
          const startTime = consecutiveSlots[0].startTime;
          const endTime = consecutiveSlots[consecutiveSlots.length - 1].endTime;
          const [startH, startM] = startTime.split(':').map(Number);
          const [endH, endM] = endTime.split(':').map(Number);
          const durationMins = endH * 60 + endM - (startH * 60 + startM);

          onSlotSelect({
            date: selectedDate,
            startTime,
            endTime,
            durationMins,
            slotCount: slotIds.length,
            slotIds,
          });
          return;
        }
      }
    }
    // Clear selection if can't re-select with new unit count
    onSlotSelect(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUnits, requiredSlots]);

  // Handle slot click - auto-select consecutive slots
  const handleSlotClick = useCallback(
    (slot: TimeSlot) => {
      if (!slot.isAvailable) return;

      // If clicking on already selected slot, deselect
      if (selectedSlot?.slotIds.includes(slot.id)) {
        onSlotSelect(null);
        return;
      }

      // Find consecutive available slots starting from clicked slot
      const consecutiveSlots = findConsecutiveSlots(slot, slots, requiredSlots);

      // Check if we have enough consecutive slots
      if (consecutiveSlots.length < requiredSlots) {
        // Not enough consecutive slots available
        return;
      }

      // Create selection
      const slotIds = consecutiveSlots.map((s) => s.id);
      const startTime = consecutiveSlots[0].startTime;
      const endTime = consecutiveSlots[consecutiveSlots.length - 1].endTime;
      const [startH, startM] = startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);
      const durationMins = endH * 60 + endM - (startH * 60 + startM);

      onSlotSelect({
        date: selectedDate,
        startTime,
        endTime,
        durationMins,
        slotCount: slotIds.length,
        slotIds,
      });
    },
    [slots, selectedSlot, selectedDate, onSlotSelect, requiredSlots]
  );

  // Check if a slot can be selected as a starting point
  const canSelectSlot = useCallback(
    (slot: TimeSlot): boolean => {
      if (!slot.isAvailable) return false;

      // Check if we have enough consecutive slots from this point
      const consecutiveSlots = findConsecutiveSlots(slot, slots, requiredSlots);
      return consecutiveSlots.length >= requiredSlots;
    },
    [slots, requiredSlots]
  );

  // Calculate actual units from selection
  const actualUnits = useMemo(() => {
    if (!selectedSlot) return 0;
    return Math.round(selectedSlot.durationMins / unitDuration);
  }, [selectedSlot, unitDuration]);

  if (isLoading) {
    return <TimeSlotGridSkeleton />;
  }

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <span className="text-4xl">📅</span>
        <p className="mt-2 text-gray-500">{t('slots.noSlotsAvailable')}</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Unit selector */}
      <UnitSelector
        selectedUnits={selectedUnits}
        onUnitsChange={setSelectedUnits}
        unitDuration={unitDuration}
      />

      {/* Selection summary */}
      {selectedSlot && (
        <div className="flex items-center justify-between rounded-lg bg-primary/5 px-4 py-3">
          <div>
            <span className="text-sm font-medium text-primary">
              {selectedSlot.startTime} - {selectedSlot.endTime}
            </span>
            <span className="ml-2 text-sm text-gray-500">
              ({actualUnits}{' '}
              {actualUnits === 1 ? t('slots.unit') : t('slots.units')})
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSlotSelect(null)}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            {t('slots.clear')}
          </button>
        </div>
      )}

      {/* Slots grid */}
      <motion.div
        variants={slotGridVariants}
        initial="initial"
        animate="animate"
        className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8"
      >
        {slots.map((slot) => {
          const isSelected = selectedSlot?.slotIds.includes(slot.id) || false;
          const position = getSlotPosition(slot, selectedSlot, slots);
          const canSelect = canSelectSlot(slot) || isSelected;

          return (
            <SlotCell
              key={slot.id}
              slot={slot}
              isSelected={isSelected}
              position={position}
              canSelect={canSelect}
              onSelect={() => handleSlotClick(slot)}
            />
          );
        })}
      </motion.div>

      {/* Help text */}
      <p className="text-center text-xs text-gray-400">
        {t('slots.helpTextUnits', {
          units: selectedUnits,
          duration: selectedUnits * unitDuration,
        })}
      </p>
    </div>
  );
}
