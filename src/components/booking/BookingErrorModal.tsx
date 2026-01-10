'use client';

/**
 * BookingErrorModal - Error Alert for Booking Failures
 *
 * A stacked modal component that displays booking errors.
 * Uses the modal stack pattern to properly center on top of
 * any existing modals.
 */

import React from 'react';
import { useTranslations } from 'next-intl';
import { PiWarningCircle } from 'react-icons/pi';
import { Button } from '@/components/ui/button';

// ============================================================================
// Types
// ============================================================================

export interface BookingErrorModalContentProps {
  /** Error message to display */
  message: string;
  /** Optional custom title */
  title?: string;
  /** Close callback */
  onClose: () => void;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Content for the booking error modal.
 * This component is rendered inside the modal stack.
 */
export function BookingErrorModalContent({
  message,
  title,
  onClose,
}: BookingErrorModalContentProps) {
  const t = useTranslations('booking');

  return (
    <div className="flex flex-col items-center p-6">
      {/* Icon */}
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
        <PiWarningCircle className="h-8 w-8 text-red-600" />
      </div>

      {/* Title */}
      <h3 className="mt-4 text-center text-lg font-semibold text-gray-900">
        {title || t('errors.bookingErrorTitle')}
      </h3>

      {/* Message */}
      <p className="mt-2 text-center text-gray-600">{message}</p>

      {/* Action button */}
      <div className="mt-6 w-full">
        <Button
          variant="solid"
          color="primary"
          className="w-full"
          onClick={onClose}
        >
          {t('errors.understood')}
        </Button>
      </div>
    </div>
  );
}

export default BookingErrorModalContent;
