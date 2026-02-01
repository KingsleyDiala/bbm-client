/**
 * Booking Request Hook
 *
 * Creates a new booking/appointment request for a student.
 * Handles the submission and state management.
 */

import React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useAtom, useSetAtom } from 'jotai';
import {
  trainingAppointmentsApi,
  CreateDriveAppointment,
} from '@/data/api/fs-manager/training-appointments';
import { QUERY_KEYS } from '@/config/query-config';
import {
  bookingStateAtom,
  setSubmittingAtom,
  setBookingResultAtom,
  BookingResult,
  CreateBookingInput,
  bookingQueryKeys,
} from '@/store/booking';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// Types
// ============================================================================

interface UseBookingRequestOptions {
  /** Callback on successful booking */
  onSuccess?: (result: BookingResult) => void;
  /** Callback on error with message */
  onError?: (error: Error, errorMessage: string) => void;
}

interface UseBookingRequestResult {
  /** Submit a booking request */
  submitBooking: (input: CreateBookingInput) => Promise<BookingResult>;
  /** Whether submission is in progress */
  isSubmitting: boolean;
  /** Error if any */
  error: Error | null;
  /** Extracted error message for display */
  errorMessage: string | null;
  /** Reset error state */
  reset: () => void;
}

// ============================================================================
// Helpers
// ============================================================================

/**
 * Extract error message from API error
 */
function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message || fallback;
  }
  return fallback;
}

/**
 * Transform booking input to API payload for regular booking
 */
function transformToApiPayload(
  input: CreateBookingInput
): CreateDriveAppointment {
  return {
    student: input.studentId,
    instructor: input.instructorId,
    vehicle: input.vehicleId,
    product_id: input.productId,
    class: input.classId,
    start: input.start,
    end: input.end,
    units: input.units,
    notes: input.notes,
    email_invoice: input.emailInvoice,
  };
}

/**
 * Transform booking input to admin request API payload
 */
function transformToAdminRequestPayload(input: CreateBookingInput) {
  const config = input.adminRequestConfig!;
  return {
    student_id: input.studentId,
    instructor_id: input.instructorId,
    class_id: input.classId,
    product_id: input.productId,
    requested_start: input.start,
    requested_end: input.end,
    price: input.price ?? 0,
    vehicle_id: input.vehicleId,
    notes: input.notes,
    requires_instructor_approval: config.requiresInstructorApproval,
    requires_student_approval: config.requiresStudentApproval,
    expires_in_hours: config.expiresInHours,
  };
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Create a booking request
 *
 * @param options - Hook options
 * @returns Booking submission utilities
 *
 * @example
 * ```tsx
 * const { submitBooking, isSubmitting } = useBookingRequest({
 *   onSuccess: (result) => {
 *     console.log('Booking created:', result.id);
 *   },
 * });
 *
 * // Submit booking
 * await submitBooking({
 *   studentId: '...',
 *   instructorId: '...',
 *   // ...
 * });
 * ```
 */
export function useBookingRequest(
  options: UseBookingRequestOptions = {}
): UseBookingRequestResult {
  const t = useTranslations('booking');
  const queryClient = useQueryClient();

  const setSubmitting = useSetAtom(setSubmittingAtom);
  const setBookingResult = useSetAtom(setBookingResultAtom);

  // Track extracted error message for modal display
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const mutation = useMutation<BookingResult, Error, CreateBookingInput>({
    mutationFn: async (input) => {
      // Clear previous error
      setErrorMessage(null);

      // Check if this is an admin request
      const isAdminRequest = input.adminRequestConfig?.createAsRequest === true;

      let response;

      if (isAdminRequest) {
        // Create as admin request - requires approval
        const payload = transformToAdminRequestPayload(input);
        response =
          await trainingAppointmentsApi.createAdminAppointmentRequest(payload);
      } else {
        // Regular booking - direct appointment creation
        const payload = transformToApiPayload(input);
        response =
          await trainingAppointmentsApi.createNewDriveAppointment(payload);
      }

      // Handle response - API may return { data: appointment } or appointment directly
      // Also handle the case where httpClient.post unwraps to { success, data }
      const appointment = response?.data || response;

      if (!appointment?.id) {
        throw new Error(t('errors.bookingFailed'));
      }

      // Transform response to BookingResult
      const result: BookingResult = {
        id: appointment.id,
        status: isAdminRequest ? 'pending' : 'pending', // Admin requests are always pending approval
        message: isAdminRequest
          ? t('adminRequest.requestCreated')
          : t('success.bookingCreated'),
        canBookAgain: true,
      };

      return result;
    },
    onMutate: () => {
      // Set submitting state in atom
      setSubmitting(true);
      // Clear any previous error
      setErrorMessage(null);
    },
    onSuccess: (result, input) => {
      // Update atom with result
      setBookingResult(result);

      // Show success toast
      toast.success(result.message || t('success.bookingCreated'));

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.STUDENTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT, input.studentId],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.INSTRUCTOR_APPOINTMENTS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.VEHICLE_APPOINTMENTS],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.CAN_BOOK, input.studentId],
      });
      queryClient.invalidateQueries({ queryKey: bookingQueryKeys.all });

      // Call custom success handler
      options.onSuccess?.(result);
    },
    onError: (error, _input) => {
      // Reset submitting state
      setSubmitting(false);

      // Extract error message for modal display (don't show toast)
      const message = getErrorMessage(error, t('errors.bookingFailed'));
      setErrorMessage(message);

      // Call custom error handler with the extracted message
      options.onError?.(error, message);
    },
  });

  const submitBooking = async (
    input: CreateBookingInput
  ): Promise<BookingResult> => {
    return mutation.mutateAsync(input);
  };

  const reset = () => {
    mutation.reset();
    setErrorMessage(null);
  };

  return {
    submitBooking,
    isSubmitting: mutation.isPending,
    error: mutation.error || null,
    errorMessage,
    reset,
  };
}

/**
 * Hook that integrates with booking state atoms
 * for a more streamlined submission flow
 */
export function useBookingSubmit(studentId: string) {
  const t = useTranslations('booking');
  const tCommon = useTranslations('common');
  const [bookingState] = useAtom(bookingStateAtom);
  const { showError } = useFeedbackModal();

  const { submitBooking, isSubmitting, error, errorMessage, reset } =
    useBookingRequest();

  /**
   * Submit booking using current atom state
   */
  const submit = async (): Promise<BookingResult | null> => {
    // Validate required fields
    if (!bookingState.selectedProduct) {
      showError(t('validation.selectProduct'), { title: tCommon('error') });
      return null;
    }
    if (!bookingState.selectedInstructor) {
      showError(t('validation.selectInstructor'), { title: tCommon('error') });
      return null;
    }
    if (!bookingState.selectedDate || !bookingState.selectedSlot) {
      showError(t('validation.selectTimeSlot'), { title: tCommon('error') });
      return null;
    }
    if (!bookingState.selectedVehicle) {
      showError(t('validation.selectVehicle'), { title: tCommon('error') });
      return null;
    }
    if (!bookingState.selectedClass?.id) {
      showError(t('validation.selectClass'), { title: tCommon('error') });
      return null;
    }

    // Build input from atom state
    const { selectedSlot, selectedDate } = bookingState;

    // Combine date and times to create ISO strings
    const startDateTime = new Date(
      `${selectedDate}T${selectedSlot.startTime}:00`
    );
    const endDateTime = new Date(`${selectedDate}T${selectedSlot.endTime}:00`);

    // Calculate training units from duration (typically 45 minutes per unit)
    const unitDurationMins =
      bookingState.selectedProduct.unitDurationMins || 45;
    const trainingUnits = Math.ceil(
      selectedSlot.durationMins / unitDurationMins
    );

    // Calculate price from product price per unit * training units
    const pricePerUnit = bookingState.selectedProduct.pricePerUnit || 0;
    const totalPrice = pricePerUnit * trainingUnits;

    const input: CreateBookingInput = {
      studentId,
      instructorId: bookingState.selectedInstructor.id,
      vehicleId: bookingState.selectedVehicle.id,
      productId: bookingState.selectedProduct.id,
      classId: bookingState.selectedClass.id,
      start: startDateTime.toISOString(),
      end: endDateTime.toISOString(),
      units: trainingUnits,
      notes: bookingState.notes || undefined,
      pickupLocation: bookingState.pickupLocation || undefined,
      emailInvoice: bookingState.emailInvoice,
      // Include admin request config if creating as request
      adminRequestConfig: bookingState.adminRequestConfig.createAsRequest
        ? bookingState.adminRequestConfig
        : undefined,
      // Include price for admin requests
      price: totalPrice,
    };

    try {
      return await submitBooking(input);
    } catch {
      // Error is already handled by onError callback which sets errorMessage
      // Return null to prevent unhandled exception from propagating to UI
      return null;
    }
  };

  return {
    submit,
    isSubmitting,
    error,
    /** Error message extracted from API response for modal display */
    errorMessage,
    reset,
    /** Clear error state (dismiss modal) */
    clearError: reset,
    // Expose state for UI feedback
    isValid:
      !!bookingState.selectedProduct &&
      !!bookingState.selectedInstructor &&
      !!bookingState.selectedDate &&
      !!bookingState.selectedSlot &&
      !!bookingState.selectedVehicle &&
      !!bookingState.selectedClass?.id,
  };
}

export default useBookingRequest;
