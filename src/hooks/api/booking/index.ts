/**
 * Booking API Hooks
 *
 * Hooks for the multi-step booking wizard:
 * - Eligibility checking
 * - Available slots fetching
 * - Price calculation
 * - Instructor availability
 * - Booking submission
 */

// Eligibility
export {
  useBookingEligibility,
  useHasEligibilityIssue,
} from './use-booking-eligibility';

// Available slots
export {
  useAvailableSlots,
  usePrefetchAvailableSlots,
} from './use-available-slots';

// Price calculation
export {
  usePriceCalculation,
  usePriceFromProduct,
} from './use-price-calculation';

// Instructor availability
export {
  useInstructorAvailability,
  useInstructorAvailabilityCounts,
  useHasInstructorAvailability,
} from './use-instructor-availability';

// Booking submission
export {
  useBookingRequest,
  useBookingSubmit,
} from './use-booking-request';

// Available lesson types
export {
  useAvailableLessonTypes,
  groupLessonTypesByCategory,
} from './use-available-lesson-types';
export type { AvailableLessonType } from './use-available-lesson-types';
