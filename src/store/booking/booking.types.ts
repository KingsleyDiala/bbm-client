/**
 * Booking System Types
 *
 * Types for the multi-step booking wizard, supporting:
 * - 5-step wizard flow (lesson-type → instructor → datetime → confirm → success)
 * - Multi-slot consecutive time selection
 * - Real-time price calculation
 * - Eligibility checking
 */

import { TClass } from '@/data/api/helper/fahrschule/class';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { PriceListProductsCategory } from '@/data/api/helper/fahrschule/finSuite/price-list-products';

// ============================================================================
// Mode & Step Types
// ============================================================================

/**
 * Booking mode - determines the wizard flow
 * - 'student': Student books for themselves (selects instructor)
 * - 'instructor': Instructor/staff books for a student (selects student first)
 */
export type BookingMode = 'student' | 'instructor';

/**
 * Wizard step identifiers
 * Note: 'student' step is only used in instructor mode
 * Note: 'options' step is only used in instructor mode for choosing direct vs request
 */
export type BookingStep =
  | 'student'
  | 'lesson-type'
  | 'instructor'
  | 'datetime'
  | 'options'
  | 'confirm';

/**
 * Step order for each booking mode
 * Both modes now include the 'options' step to allow admins to choose between
 * direct booking and request with approval
 */
export const STEP_ORDER: Record<BookingMode, BookingStep[]> = {
  student: ['lesson-type', 'instructor', 'datetime', 'options', 'confirm'],
  instructor: ['student', 'lesson-type', 'datetime', 'options', 'confirm'],
};

/**
 * Step configuration for progress indicator
 */
export interface BookingStepConfig {
  id: BookingStep;
  label: string;
  description?: string;
  icon?: string;
}

// ============================================================================
// Product/Lesson Type Selection
// ============================================================================

/**
 * Selected product/lesson type
 */
export interface SelectedProduct {
  id: string;
  name: string;
  category: PriceListProductsCategory;
  pricePerUnit: number;
  /** Duration in minutes per unit (typically 45) */
  unitDurationMins: number;
}

/**
 * Product option for selection UI
 */
export interface ProductOption {
  id: string;
  name: string;
  category: PriceListProductsCategory;
  pricePerUnit: number;
  unitDurationMins: number;
  description?: string;
  /** Whether this product is available for the selected class */
  isAvailable: boolean;
}

// ============================================================================
// Vehicle Selection
// ============================================================================

/**
 * Selected vehicle with display information
 */
export interface SelectedVehicle {
  id: string;
  /** Display name (e.g., "VW Golf") */
  name: string;
  /** Brand/manufacturer (optional) */
  brand?: string;
  /** Model (optional) */
  model?: string;
  /** License plate (optional) */
  licensePlate?: string;
}

// ============================================================================
// Instructor Selection
// ============================================================================

/**
 * Selected instructor with minimal data for state
 */
export interface SelectedInstructor {
  id: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
  /** Whether instructor auto-approves bookings */
  autoApprove?: boolean;
}

/**
 * Instructor option for selection UI with availability info
 */
export interface InstructorOption {
  id: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
  email: string;
  autoApprove?: boolean;
  /** Number of available slots in the next 7 days */
  availabilityCount: number;
  /** Available vehicles for this instructor */
  vehicleIds: string[];
}

// ============================================================================
// Student Selection (for instructor mode)
// ============================================================================

/**
 * Selected student with minimal data for state (used in instructor mode)
 */
export interface SelectedStudent {
  id: string;
  firstName: string;
  lastName: string;
  imageUrl?: string;
  /** Student's classes for lesson type selection */
  classes?: SelectedClass[];
  /** Student's branch for default pickup location */
  branch?: {
    address: string;
    city: string;
    postcode: string;
  };
}

// ============================================================================
// Class Selection
// ============================================================================

/**
 * Selected class
 */
export interface SelectedClass {
  id: string;
  name: string;
  category?: string;
}

// ============================================================================
// Time Slot Selection
// ============================================================================

/**
 * Individual time slot
 */
export interface TimeSlot {
  id: string;
  /** Start time in HH:mm format */
  startTime: string;
  /** End time in HH:mm format */
  endTime: string;
  /** Duration in minutes */
  durationMins: number;
  /** Whether this slot is available */
  isAvailable: boolean;
  /** Reason if unavailable */
  blockedReason?: SlotBlockReason;
}

/**
 * Reasons a slot may be blocked
 */
export type SlotBlockReason =
  | 'already_booked'
  | 'instructor_unavailable'
  | 'vehicle_unavailable'
  | 'vacation'
  | 'sick_leave'
  | 'training'
  | 'holiday'
  | 'past'
  | 'minimum_notice'
  | 'booking_window'
  | 'conflict';

/**
 * Available day with its time slots
 */
export interface AvailableDay {
  /** Date in YYYY-MM-DD format */
  date: string;
  /** Display label (e.g., "Today", "Tomorrow", "Mon 15") */
  label: string;
  /** Whether any slots are available this day */
  hasAvailability: boolean;
  /** Number of available slots */
  availableSlotCount: number;
  /** If entire day is blocked, the reason */
  blockedReason?: DayBlockReason;
  /** Time slots for this day */
  slots: TimeSlot[];
}

/**
 * Reasons an entire day may be blocked
 */
export type DayBlockReason =
  | 'vacation'
  | 'sick_leave'
  | 'training'
  | 'holiday'
  | 'no_availability'
  | 'past'
  | 'booking_window';

/**
 * Selected time slot(s) - supports consecutive multi-slot selection
 */
export interface SelectedSlot {
  /** Date in YYYY-MM-DD format */
  date: string;
  /** Start time of first slot in HH:mm format */
  startTime: string;
  /** End time of last slot in HH:mm format */
  endTime: string;
  /** Total duration in minutes */
  durationMins: number;
  /** Number of consecutive slots selected */
  slotCount: number;
  /** Array of individual slot IDs for reference */
  slotIds: string[];
}

/**
 * Initial calendar slot from calendar pre-selection
 * Used when wizard is opened by clicking on a time range in the calendar
 */
export interface InitialCalendarSlot {
  /** Date in YYYY-MM-DD format */
  date: string;
  /** Start time in HH:mm format */
  startTime: string;
  /** End time in HH:mm format */
  endTime: string;
  /** Duration in minutes */
  durationMins: number;
  /** Whether duration was auto-extended to meet lesson type minimum */
  wasExtended?: boolean;
  /** Whether duration was auto-truncated to meet lesson type maximum */
  wasTruncated?: boolean;
  /** Original duration before extension/truncation */
  originalDurationMins?: number;
}

// ============================================================================
// Price Calculation
// ============================================================================

/**
 * Price breakdown for confirmation display
 */
export interface PriceBreakdown {
  /** Base price per unit */
  pricePerUnit: number;
  /** Number of units (lessons) */
  units: number;
  /** Subtotal before any adjustments */
  subtotal: number;
  /** Any discounts applied */
  discount: number;
  /** Tax amount */
  tax: number;
  /** Final total */
  total: number;
  /** Whether tax is included in displayed prices */
  taxIncluded: boolean;
}

/**
 * Coverage split between student and benefactors
 */
export interface CoverageBreakdown {
  /** Amount student will pay */
  studentAmount: number;
  /** Total covered by benefactors */
  benefactorAmount: number;
  /** Individual benefactor contributions */
  benefactorContributions: BenefactorContribution[];
}

export interface BenefactorContribution {
  benefactorId: string;
  benefactorName: string;
  amount: number;
  coverageType: string;
}

// ============================================================================
// Eligibility & Validation
// ============================================================================

/**
 * Booking eligibility check result
 */
export interface BookingEligibility {
  /** Whether booking is allowed */
  canBook: boolean;
  /** Reason if booking is blocked */
  reason?: string;
  /** Specific issues that need resolution */
  issues: EligibilityIssue[];
}

export interface EligibilityIssue {
  type: EligibilityIssueType;
  message: string;
  /** Optional action to resolve (e.g., link to documents page) */
  actionUrl?: string;
  actionLabel?: string;
}

export type EligibilityIssueType =
  | 'documents_unsigned'
  | 'balance_exceeded'
  | 'booking_restricted'
  | 'no_class_assigned'
  | 'no_price_list'
  | 'no_instructors'
  | 'account_inactive';

// ============================================================================
// Admin Request Configuration
// ============================================================================

/**
 * Configuration for admin-initiated appointment requests
 * When createAsRequest is true, the appointment requires approval
 */
export interface AdminRequestConfig {
  /** Create as a request instead of direct booking */
  createAsRequest: boolean;
  /** Whether instructor must approve */
  requiresInstructorApproval: boolean;
  /** Whether student must approve */
  requiresStudentApproval: boolean;
  /** Hours until request expires (1-168) */
  expiresInHours: number;
}

/**
 * Default admin request configuration
 * By default, creates a direct appointment (no approval required)
 * Admin can choose to create as request on the options step
 */
export const defaultAdminRequestConfig: AdminRequestConfig = {
  createAsRequest: false,
  requiresInstructorApproval: false,
  requiresStudentApproval: false,
  expiresInHours: 48,
};

// ============================================================================
// Booking State
// ============================================================================

/**
 * Complete booking wizard state
 */
export interface BookingState {
  /** Booking mode - determines wizard flow */
  mode: BookingMode;
  /** Current step */
  step: BookingStep;
  /** Direction of navigation for animations */
  direction: 'forward' | 'backward';
  /** Selected student (used in instructor mode) */
  selectedStudent: SelectedStudent | null;
  /** Selected class (if student has multiple) */
  selectedClass: SelectedClass | null;
  /** Selected lesson type/product */
  selectedProduct: SelectedProduct | null;
  /** Selected instructor */
  selectedInstructor: SelectedInstructor | null;
  /** Selected date (YYYY-MM-DD format) */
  selectedDate: string | null;
  /** Selected time slot(s) */
  selectedSlot: SelectedSlot | null;
  /** Selected vehicle */
  selectedVehicle: SelectedVehicle | null;
  /** Pickup location/notes */
  pickupLocation: string;
  /** Additional notes */
  notes: string;
  /** Whether to email invoice */
  emailInvoice: boolean;
  /** Calculated price breakdown */
  priceBreakdown: PriceBreakdown | null;
  /** Whether booking is being submitted */
  isSubmitting: boolean;
  /** Booking result after successful submission */
  bookingResult: BookingResult | null;
  /** Initial slot from calendar selection (null if wizard opened without pre-selection) */
  initialCalendarSlot: InitialCalendarSlot | null;
  /** Admin request configuration (only for instructor mode) */
  adminRequestConfig: AdminRequestConfig;
}

/**
 * Initial/default booking state for student mode
 */
export const initialBookingState: BookingState = {
  mode: 'student',
  step: 'lesson-type',
  direction: 'forward',
  selectedStudent: null,
  selectedClass: null,
  selectedProduct: null,
  selectedInstructor: null,
  selectedDate: null,
  selectedSlot: null,
  selectedVehicle: null,
  pickupLocation: '',
  notes: '',
  emailInvoice: true,
  priceBreakdown: null,
  isSubmitting: false,
  bookingResult: null,
  initialCalendarSlot: null,
  adminRequestConfig: { ...defaultAdminRequestConfig },
};

/**
 * Initial booking state for instructor mode
 */
export const initialInstructorBookingState: BookingState = {
  mode: 'instructor',
  step: 'student',
  direction: 'forward',
  selectedStudent: null,
  selectedClass: null,
  selectedProduct: null,
  selectedInstructor: null,
  selectedDate: null,
  selectedSlot: null,
  selectedVehicle: null,
  pickupLocation: '',
  notes: '',
  emailInvoice: true,
  priceBreakdown: null,
  isSubmitting: false,
  bookingResult: null,
  initialCalendarSlot: null,
  adminRequestConfig: { ...defaultAdminRequestConfig },
};

// ============================================================================
// Booking Request & Response
// ============================================================================

/**
 * Input for creating a booking request
 */
export interface CreateBookingInput {
  studentId: string;
  instructorId: string;
  vehicleId: string;
  productId: string;
  classId: string;
  /** ISO datetime string */
  start: string;
  /** ISO datetime string */
  end: string;
  units: number;
  notes?: string;
  pickupLocation?: string;
  emailInvoice: boolean;
  /** Admin request configuration (optional) */
  adminRequestConfig?: AdminRequestConfig;
  /** Price for admin request (calculated from product * units) */
  price?: number;
}

/**
 * Result after successful booking
 */
export interface BookingResult {
  id: string;
  status: 'pending' | 'confirmed' | 'approved';
  message: string;
  /** For "Book Again" feature */
  canBookAgain: boolean;
}

// ============================================================================
// Available Slots API Response
// ============================================================================

/**
 * Response from available slots API
 */
export interface GetAvailableSlotsResponse {
  days: AvailableDay[];
  /** Period covered */
  startDate: string;
  endDate: string;
  /** Total available slots in period */
  totalAvailable: number;
}

/**
 * Parameters for fetching available slots
 */
export interface GetAvailableSlotsParams {
  instructorId: string;
  /** Start of date range (YYYY-MM-DD) */
  startDate: string;
  /** End of date range (YYYY-MM-DD) */
  endDate: string;
  /** Duration needed in minutes */
  durationMins: number;
  /** Optional class filter */
  classId?: string;
}

// ============================================================================
// Instructor Availability Counts
// ============================================================================

/**
 * Instructor availability count for the next N days
 */
export interface InstructorAvailabilityCount {
  instructorId: string;
  availableSlots: number;
  /** Earliest available date */
  nextAvailableDate?: string;
}

// ============================================================================
// React Query Keys
// ============================================================================

/**
 * Query keys for booking-related queries
 */
export const bookingQueryKeys = {
  all: ['booking'] as const,
  eligibility: (studentId: string) =>
    [...bookingQueryKeys.all, 'eligibility', studentId] as const,
  products: (classId?: string) =>
    [...bookingQueryKeys.all, 'products', classId] as const,
  lessonTypes: (studentId: string, classId?: string) =>
    [...bookingQueryKeys.all, 'lesson-types', studentId, classId] as const,
  instructors: (studentId: string) =>
    [...bookingQueryKeys.all, 'instructors', studentId] as const,
  instructorAvailability: (instructorIds: string[], days: number) =>
    [
      ...bookingQueryKeys.all,
      'instructor-availability',
      instructorIds,
      days,
    ] as const,
  availableSlots: (params: GetAvailableSlotsParams) =>
    [...bookingQueryKeys.all, 'slots', params] as const,
  vehicles: (instructorId: string, start: string, end: string) =>
    [...bookingQueryKeys.all, 'vehicles', instructorId, start, end] as const,
  priceCalculation: (productId: string, units: number, classId?: string) =>
    [...bookingQueryKeys.all, 'price', productId, units, classId] as const,
} as const;

// ============================================================================
// Prefill Types (for "Book Again" feature)
// ============================================================================

/**
 * Data to prefill when using "Book Again"
 */
export interface BookingPrefillData {
  classId?: string;
  productId?: string;
  instructorId?: string;
  vehicle?: SelectedVehicle;
  /** Skip to datetime step if instructor is already selected */
  skipToStep?: BookingStep;
}

// ============================================================================
// Exports for external use
// ============================================================================

export type { TClass, TFile, PriceListProductsCategory };
