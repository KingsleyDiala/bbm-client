/**
 * Booking Wizard State Atoms
 * Jotai atoms for managing the multi-step booking flow
 *
 * Follows patterns from:
 * - Mobile app booking atoms (action-based updates)
 * - Frontend checkout atoms (derived atoms)
 */

import { atom } from 'jotai';
import { format, differenceInMinutes } from 'date-fns';
import {
  BookingState,
  BookingStep,
  BookingMode,
  SelectedClass,
  SelectedProduct,
  SelectedInstructor,
  SelectedStudent,
  SelectedSlot,
  SelectedVehicle,
  PriceBreakdown,
  BookingResult,
  BookingPrefillData,
  InitialCalendarSlot,
  AdminRequestConfig,
  initialBookingState,
  initialInstructorBookingState,
  defaultAdminRequestConfig,
  STEP_ORDER,
} from './booking.types';

// ============================================================================
// Initial Slot Input Type (from calendar selection)
// ============================================================================

/**
 * Input type for initial slot from calendar selection
 * Uses Date objects for easier calendar integration
 */
export interface InitialSlotInput {
  /** Date of the selected slot */
  date: Date;
  /** Start time of the selection */
  startTime: Date;
  /** End time of the selection */
  endTime: Date;
  /** Duration in minutes (calculated from start/end) */
  durationMins?: number;
}

// ============================================================================
// Core State Atom
// ============================================================================

/**
 * Core booking state atom
 * Single source of truth for the entire booking wizard
 */
export const bookingStateAtom = atom<BookingState>(initialBookingState);

// ============================================================================
// Derived Read-Only Atoms
// ============================================================================

/** Booking mode (student or instructor) */
export const bookingModeAtom = atom((get) => get(bookingStateAtom).mode);

/** Current wizard step */
export const bookingStepAtom = atom((get) => get(bookingStateAtom).step);

/** Navigation direction for animations */
export const bookingDirectionAtom = atom(
  (get) => get(bookingStateAtom).direction
);

/** Selected student (for instructor mode) */
export const selectedStudentAtom = atom(
  (get) => get(bookingStateAtom).selectedStudent
);

/** Selected class */
export const selectedClassAtom = atom(
  (get) => get(bookingStateAtom).selectedClass
);

/** Selected product/lesson type */
export const selectedProductAtom = atom(
  (get) => get(bookingStateAtom).selectedProduct
);

/** Selected instructor */
export const selectedInstructorAtom = atom(
  (get) => get(bookingStateAtom).selectedInstructor
);

/** Selected date */
export const selectedDateAtom = atom(
  (get) => get(bookingStateAtom).selectedDate
);

/** Selected time slot(s) */
export const selectedSlotAtom = atom(
  (get) => get(bookingStateAtom).selectedSlot
);

/** Selected vehicle */
export const selectedVehicleAtom = atom(
  (get) => get(bookingStateAtom).selectedVehicle
);

/** Pickup location */
export const pickupLocationAtom = atom(
  (get) => get(bookingStateAtom).pickupLocation
);

/** Notes */
export const notesAtom = atom((get) => get(bookingStateAtom).notes);

/** Email invoice preference */
export const emailInvoiceAtom = atom(
  (get) => get(bookingStateAtom).emailInvoice
);

/** Admin request configuration */
export const adminRequestConfigAtom = atom(
  (get) => get(bookingStateAtom).adminRequestConfig
);

/** Price breakdown */
export const priceBreakdownAtom = atom(
  (get) => get(bookingStateAtom).priceBreakdown
);

/** Submitting state */
export const isSubmittingAtom = atom(
  (get) => get(bookingStateAtom).isSubmitting
);

/** Booking result */
export const bookingResultAtom = atom(
  (get) => get(bookingStateAtom).bookingResult
);

/** Initial calendar slot (from calendar pre-selection) */
export const initialCalendarSlotAtom = atom(
  (get) => get(bookingStateAtom).initialCalendarSlot
);

// ============================================================================
// Computed/Derived Atoms
// ============================================================================

/**
 * Check if student step is complete (instructor mode only)
 */
export const isStudentCompleteAtom = atom((get) => {
  const { selectedStudent } = get(bookingStateAtom);
  return selectedStudent !== null;
});

/**
 * Check if lesson type step is complete
 */
export const isLessonTypeCompleteAtom = atom((get) => {
  const { selectedProduct } = get(bookingStateAtom);
  return selectedProduct !== null;
});

/**
 * Check if instructor step is complete (student mode only)
 */
export const isInstructorCompleteAtom = atom((get) => {
  const { selectedInstructor } = get(bookingStateAtom);
  return selectedInstructor !== null;
});

/**
 * Check if step 3 (date/time) is complete
 */
export const isDateTimeCompleteAtom = atom((get) => {
  const { selectedDate, selectedSlot, selectedVehicle } = get(bookingStateAtom);
  return (
    selectedDate !== null && selectedSlot !== null && selectedVehicle !== null
  );
});

/**
 * Check if all required booking fields are filled
 */
export const isBookingCompleteAtom = atom((get) => {
  const state = get(bookingStateAtom);
  return (
    state.selectedProduct !== null &&
    state.selectedInstructor !== null &&
    state.selectedDate !== null &&
    state.selectedSlot !== null &&
    state.selectedVehicle !== null
  );
});

/**
 * Calculate number of units from selected slot
 */
export const selectedUnitsAtom = atom((get) => {
  const state = get(bookingStateAtom);
  if (!state.selectedSlot || !state.selectedProduct) return 1;
  // Each unit is typically 45 minutes
  const unitDuration = state.selectedProduct.unitDurationMins || 45;
  return Math.max(
    1,
    Math.round(state.selectedSlot.durationMins / unitDuration)
  );
});

/**
 * Get formatted selected instructor name
 */
export const selectedInstructorNameAtom = atom((get) => {
  const instructor = get(selectedInstructorAtom);
  if (!instructor) return '';
  return `${instructor.firstName} ${instructor.lastName}`;
});

/**
 * Get step order based on current mode
 */
export const stepOrderAtom = atom((get) => {
  const mode = get(bookingModeAtom);
  return STEP_ORDER[mode];
});

/**
 * Get step number (1-4) from step ID
 */
export const currentStepNumberAtom = atom((get) => {
  const step = get(bookingStepAtom);
  const stepOrder = get(stepOrderAtom);
  return stepOrder.indexOf(step) + 1;
});

/**
 * Check if we can navigate to a specific step
 */
export const canNavigateToStepAtom = atom((get) => {
  const currentStep = get(currentStepNumberAtom);
  return (targetStep: number) => {
    // Can always go back to completed steps
    return targetStep < currentStep;
  };
});

// ============================================================================
// Action Atoms
// ============================================================================

/**
 * Set the current step (with direction tracking for animations)
 */
export const setStepAtom = atom(null, (get, set, step: BookingStep) => {
  const currentState = get(bookingStateAtom);
  const stepOrder = STEP_ORDER[currentState.mode];
  const currentIndex = stepOrder.indexOf(currentState.step);
  const newIndex = stepOrder.indexOf(step);
  const direction = newIndex > currentIndex ? 'forward' : 'backward';

  set(bookingStateAtom, {
    ...currentState,
    step,
    direction,
  });
});

/**
 * Go to next step
 */
export const nextStepAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  const stepOrder = STEP_ORDER[currentState.mode];
  const currentIndex = stepOrder.indexOf(currentState.step);

  if (currentIndex < stepOrder.length - 1) {
    set(bookingStateAtom, {
      ...currentState,
      step: stepOrder[currentIndex + 1],
      direction: 'forward',
    });
  }
});

/**
 * Go to previous step
 */
export const prevStepAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  const stepOrder = STEP_ORDER[currentState.mode];
  const currentIndex = stepOrder.indexOf(currentState.step);

  if (currentIndex > 0) {
    set(bookingStateAtom, {
      ...currentState,
      step: stepOrder[currentIndex - 1],
      direction: 'backward',
    });
  }
});

/**
 * Set selected class
 */
export const setClassAtom = atom(
  null,
  (get, set, selectedClass: SelectedClass | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedClass,
      // Clear dependent selections when class changes
      selectedProduct: null,
    });
  }
);

/**
 * Set selected student and advance to lesson-type step (instructor mode only)
 */
export const setStudentAtom = atom(
  null,
  (get, set, student: SelectedStudent) => {
    const currentState = get(bookingStateAtom);
    // Auto-select class if student has only one
    const autoSelectedClass =
      student.classes?.length === 1
        ? {
            id: student.classes[0].id,
            name: student.classes[0].name,
            category: student.classes[0].category,
          }
        : null;

    set(bookingStateAtom, {
      ...currentState,
      selectedStudent: student,
      selectedClass: autoSelectedClass,
      // Clear downstream selections when student changes
      selectedProduct: null,
      selectedDate: null,
      selectedSlot: null,
      // Preserve vehicle in instructor mode (e.g., VehicleBookingWizard where vehicle is pre-selected)
      // In student mode, clear vehicle since it depends on datetime selection
      selectedVehicle:
        currentState.mode === 'instructor'
          ? currentState.selectedVehicle
          : null,
      step: 'lesson-type',
      direction: 'forward',
    });
  }
);

/**
 * Set selected student without advancing step
 */
export const setStudentOnlyAtom = atom(
  null,
  (get, set, student: SelectedStudent | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedStudent: student,
      // Clear downstream selections when student changes
      selectedClass: null,
      selectedProduct: null,
      selectedDate: null,
      selectedSlot: null,
      // Preserve vehicle in instructor mode (e.g., VehicleBookingWizard where vehicle is pre-selected)
      selectedVehicle:
        currentState.mode === 'instructor'
          ? currentState.selectedVehicle
          : null,
    });
  }
);

/**
 * Set selected product and advance to next step (mode-aware)
 * - Student mode: advances to 'instructor' step
 * - Instructor mode: advances to 'datetime' step
 */
export const setProductAtom = atom(
  null,
  (get, set, product: SelectedProduct) => {
    const currentState = get(bookingStateAtom);
    // In instructor mode, skip instructor selection and go to datetime
    const nextStep: BookingStep =
      currentState.mode === 'instructor' ? 'datetime' : 'instructor';
    set(bookingStateAtom, {
      ...currentState,
      selectedProduct: product,
      step: nextStep,
      direction: 'forward',
    });
  }
);

/**
 * Set selected product without advancing step
 */
export const setProductOnlyAtom = atom(
  null,
  (get, set, product: SelectedProduct | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedProduct: product,
    });
  }
);

/**
 * Set selected instructor and advance to datetime step
 */
export const setInstructorAtom = atom(
  null,
  (get, set, instructor: SelectedInstructor) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedInstructor: instructor,
      // Clear datetime selection when instructor changes
      selectedDate: null,
      selectedSlot: null,
      selectedVehicle: null,
      step: 'datetime',
      direction: 'forward',
    });
  }
);

/**
 * Set selected instructor without advancing step
 */
export const setInstructorOnlyAtom = atom(
  null,
  (get, set, instructor: SelectedInstructor | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedInstructor: instructor,
      // Clear datetime selection when instructor changes
      selectedDate: null,
      selectedSlot: null,
      selectedVehicle: null,
    });
  }
);

/**
 * Set selected date
 */
export const setDateAtom = atom(null, (get, set, date: string | null) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    selectedDate: date,
    // Clear slot selection when date changes
    selectedSlot: null,
  });
});

/**
 * Set selected time slot(s)
 */
export const setSlotAtom = atom(null, (get, set, slot: SelectedSlot | null) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    selectedSlot: slot,
  });
});

/**
 * Set selected vehicle
 */
export const setVehicleAtom = atom(
  null,
  (get, set, vehicle: SelectedVehicle | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedVehicle: vehicle,
    });
  }
);

/**
 * Confirm slot selection and advance to options step
 * Both modes now have the options step to allow choosing between
 * direct booking and request with approval
 */
export const confirmSlotSelectionAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  if (currentState.selectedSlot && currentState.selectedVehicle) {
    // Both modes now go to options step
    set(bookingStateAtom, {
      ...currentState,
      step: 'options',
      direction: 'forward',
    });
  }
});

/**
 * Set booking details (pickup location, notes, email preference)
 */
export const setBookingDetailsAtom = atom(
  null,
  (
    get,
    set,
    details: {
      pickupLocation?: string;
      notes?: string;
      emailInvoice?: boolean;
    }
  ) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      ...(details.pickupLocation !== undefined && {
        pickupLocation: details.pickupLocation,
      }),
      ...(details.notes !== undefined && { notes: details.notes }),
      ...(details.emailInvoice !== undefined && {
        emailInvoice: details.emailInvoice,
      }),
    });
  }
);

/**
 * Set admin request configuration
 */
export const setAdminRequestConfigAtom = atom(
  null,
  (get, set, config: Partial<AdminRequestConfig>) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      adminRequestConfig: {
        ...currentState.adminRequestConfig,
        ...config,
      },
    });
  }
);

/**
 * Reset admin request configuration to defaults
 */
export const resetAdminRequestConfigAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    adminRequestConfig: { ...defaultAdminRequestConfig },
  });
});

/**
 * Set price breakdown
 */
export const setPriceBreakdownAtom = atom(
  null,
  (get, set, priceBreakdown: PriceBreakdown | null) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      priceBreakdown,
    });
  }
);

/**
 * Set submitting state
 */
export const setSubmittingAtom = atom(
  null,
  (get, set, isSubmitting: boolean) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      isSubmitting,
    });
  }
);

/**
 * Set booking result (does not change step - wizard closes on success)
 */
export const setBookingResultAtom = atom(
  null,
  (get, set, result: BookingResult) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      bookingResult: result,
      isSubmitting: false,
    });
  }
);

/**
 * Reset booking state to initial values
 */
export const resetBookingAtom = atom(null, (_, set) => {
  set(bookingStateAtom, initialBookingState);
});

/**
 * Clear product selection only (useful when class changes)
 */
export const clearProductAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    selectedProduct: null,
  });
});

/**
 * Clear datetime selection only
 */
export const clearDateTimeAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    selectedDate: null,
    selectedSlot: null,
    selectedVehicle: null,
  });
});

/**
 * Clear initial calendar slot (e.g., when user manually changes selections)
 */
export const clearInitialCalendarSlotAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  set(bookingStateAtom, {
    ...currentState,
    initialCalendarSlot: null,
  });
});

/**
 * Pre-fill booking from past lesson (for "Book Again" feature)
 */
export const prefillBookingAtom = atom(
  null,
  (
    _,
    set,
    data: BookingPrefillData & {
      product?: SelectedProduct;
      instructor?: SelectedInstructor;
      selectedClass?: SelectedClass;
    }
  ) => {
    const skipToStep =
      data.skipToStep || (data.instructor ? 'datetime' : 'instructor');

    set(bookingStateAtom, {
      ...initialBookingState,
      selectedClass: data.selectedClass || null,
      selectedProduct: data.product || null,
      selectedInstructor: data.instructor || null,
      selectedVehicle: data.vehicle || null,
      step: skipToStep,
      direction: 'forward',
    });
  }
);

// ============================================================================
// Instructor Mode Atoms
// ============================================================================

/**
 * Initialize booking in instructor mode with pre-selected instructor
 * Optionally accepts an initial slot from calendar selection
 *
 * @param instructor - The pre-selected instructor
 * @param initialSlot - Optional initial slot from calendar selection (Date objects)
 */
export const initInstructorBookingAtom = atom(
  null,
  (_, set, instructor: SelectedInstructor, initialSlot?: InitialSlotInput) => {
    // Convert Date objects to string format if initial slot provided
    const initialCalendarSlot: InitialCalendarSlot | null = initialSlot
      ? {
          date: format(initialSlot.date, 'yyyy-MM-dd'),
          startTime: format(initialSlot.startTime, 'HH:mm'),
          endTime: format(initialSlot.endTime, 'HH:mm'),
          durationMins:
            initialSlot.durationMins ??
            differenceInMinutes(initialSlot.endTime, initialSlot.startTime),
        }
      : null;

    set(bookingStateAtom, {
      ...initialInstructorBookingState,
      selectedInstructor: instructor,
      initialCalendarSlot,
    });
  }
);

/**
 * Reset booking to instructor mode (useful when re-opening wizard)
 */
export const resetToInstructorModeAtom = atom(null, (get, set) => {
  const currentState = get(bookingStateAtom);
  // Preserve the instructor if set
  set(bookingStateAtom, {
    ...initialInstructorBookingState,
    selectedInstructor: currentState.selectedInstructor,
  });
});

// ============================================================================
// Vehicle Mode Atoms
// ============================================================================

/**
 * Initialize booking in vehicle mode with pre-selected vehicle
 * Flow: Select Instructor → Select Student → Lesson Type → DateTime → Options → Confirm
 *
 * @param vehicle - The pre-selected vehicle
 * @param initialSlot - Optional initial slot from calendar selection (Date objects)
 */
export const initVehicleBookingAtom = atom(
  null,
  (_, set, vehicle: SelectedVehicle, initialSlot?: InitialSlotInput) => {
    // Convert Date objects to string format if initial slot provided
    const initialCalendarSlot: InitialCalendarSlot | null = initialSlot
      ? {
          date: format(initialSlot.date, 'yyyy-MM-dd'),
          startTime: format(initialSlot.startTime, 'HH:mm'),
          endTime: format(initialSlot.endTime, 'HH:mm'),
          durationMins:
            initialSlot.durationMins ??
            differenceInMinutes(initialSlot.endTime, initialSlot.startTime),
        }
      : null;

    set(bookingStateAtom, {
      ...initialBookingState,
      mode: 'instructor', // Vehicle mode uses instructor mode flow
      step: 'student', // First step will be instructor selection in vehicle wizard
      selectedVehicle: vehicle,
      initialCalendarSlot,
    });
  }
);

/**
 * Set instructor for vehicle mode and advance to student step
 * After selecting instructor in vehicle mode, we proceed to select a student
 */
export const setInstructorForVehicleModeAtom = atom(
  null,
  (get, set, instructor: SelectedInstructor) => {
    const currentState = get(bookingStateAtom);
    set(bookingStateAtom, {
      ...currentState,
      selectedInstructor: instructor,
      // Stay on student step but now we have instructor selected
      step: 'student',
      direction: 'forward',
    });
  }
);

// ============================================================================
// Export Types
// ============================================================================

export type {
  BookingState,
  BookingStep,
  BookingMode,
  SelectedClass,
  SelectedProduct,
  SelectedInstructor,
  SelectedStudent,
  SelectedSlot,
  PriceBreakdown,
  BookingResult,
  BookingPrefillData,
  InitialCalendarSlot,
  AdminRequestConfig,
};
