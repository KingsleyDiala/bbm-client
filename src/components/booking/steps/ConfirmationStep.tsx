'use client';

/**
 * ConfirmationStep - Step 4: Review & Confirm
 *
 * Fourth step in the booking wizard where users review their selections
 * and confirm the booking.
 */

import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { format, parseISO } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useLocale } from 'next-intl';
import {
  PiArrowLeft,
  PiCar,
  PiCalendarBlank,
  PiClock,
  PiUser,
  PiTag,
  PiEnvelope,
  PiMapPin,
  PiNote,
} from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { translateAppointmentType } from '@/app/(dashboard)/fs-manager/calendar/utils/translate-appointment-type';
import { useCommonTranslation } from '@/hooks/use-translation';

import { TStudent } from 'store/fs-manager/types';
import {
  bookingStateAtom,
  setStepAtom,
  setBookingDetailsAtom,
} from '@/store/booking';
import { useBookingSubmit, usePriceFromProduct } from '@/hooks/api/booking';
import { useModalStack } from '@/app/shared/modal-views/modal-stack/modal-stack-context';
import { BookingErrorModalContent } from '../BookingErrorModal';
import { fadeVariants } from '../animations';

// ============================================================================
// Types
// ============================================================================

interface ConfirmationStepProps {
  student: TStudent;
}

// ============================================================================
// Summary Row
// ============================================================================

interface SummaryRowProps {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  className?: string;
}

function SummaryRow({ icon: Icon, label, value, className }: SummaryRowProps) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
        <Icon className="h-4 w-4 text-gray-600" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-xs text-gray-500">{label}</span>
        <span className="block font-medium text-gray-900">{value}</span>
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ConfirmationStep({ student }: ConfirmationStepProps) {
  const t = useTranslations('booking');
  const { t: tCommon } = useCommonTranslation();
  const locale = useLocale();
  const localeObj = locale === 'de' ? de : enUS;

  // Modal stack for stacked error modal
  const { pushModal, popModal } = useModalStack();
  const errorModalKeyRef = useRef<string | null>(null);

  // Store functions in refs to avoid dependency issues in useEffect
  const pushModalRef = useRef(pushModal);
  const popModalRef = useRef(popModal);
  pushModalRef.current = pushModal;
  popModalRef.current = popModal;

  // Atoms
  const [bookingState] = useAtom(bookingStateAtom);
  const setStep = useSetAtom(setStepAtom);
  const setBookingDetails = useSetAtom(setBookingDetailsAtom);

  // Booking submit hook with error message for modal
  const { submit, isSubmitting, isValid, errorMessage, clearError } =
    useBookingSubmit(student.id);

  // Store clearError in ref
  const clearErrorRef = useRef(clearError);
  clearErrorRef.current = clearError;

  // Show error modal using modal stack when errorMessage changes
  useEffect(() => {
    if (errorMessage) {
      // Close previous error modal if any
      if (errorModalKeyRef.current) {
        popModalRef.current();
      }

      // Push new error modal onto stack
      const handleClose = () => {
        popModalRef.current();
        clearErrorRef.current();
        errorModalKeyRef.current = null;
      };

      errorModalKeyRef.current = pushModalRef.current({
        view: (
          <BookingErrorModalContent
            message={errorMessage}
            onClose={handleClose}
          />
        ),
        options: {
          size: 'sm',
          placement: 'center',
          backdrop: 'opaque',
          isDismissible: true,
          noPadding: true,
        },
      });
    }
    // Only depend on errorMessage - functions are accessed via refs
  }, [errorMessage]);

  // Cleanup on unmount only
  useEffect(() => {
    return () => {
      if (errorModalKeyRef.current) {
        popModalRef.current();
        errorModalKeyRef.current = null;
      }
    };
  }, []);

  // Price calculation
  const units = Math.ceil((bookingState.selectedSlot?.durationMins || 45) / 45);
  const { priceBreakdown, formattedTotal } = usePriceFromProduct(
    bookingState.selectedProduct,
    units
  );

  // Get default pickup location from student's branch
  const defaultPickupLocation = useMemo(() => {
    if (!student.branch) return '';
    const { address, postcode, city } = student.branch;
    const parts = [address, postcode, city].filter(Boolean);
    return parts.join(', ');
  }, [student.branch]);

  // Set default pickup location when component mounts (if not already set)
  useEffect(() => {
    if (!bookingState.pickupLocation && defaultPickupLocation) {
      setBookingDetails({ pickupLocation: defaultPickupLocation });
    }
  }, [defaultPickupLocation, bookingState.pickupLocation, setBookingDetails]);

  // Format date and time
  const formattedDate = bookingState.selectedDate
    ? format(parseISO(bookingState.selectedDate), 'EEEE, d. MMMM yyyy', {
        locale: localeObj,
      })
    : '';
  const formattedTime = bookingState.selectedSlot
    ? `${bookingState.selectedSlot.startTime} - ${bookingState.selectedSlot.endTime} Uhr`
    : '';

  // Translate the product name to the user's locale
  const translatedProductName = bookingState.selectedProduct?.name
    ? translateAppointmentType(bookingState.selectedProduct.name, tCommon)
    : '-';

  // Handle input changes
  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBookingDetails({ notes: e.target.value });
  };

  const handlePickupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookingDetails({ pickupLocation: e.target.value });
  };

  const handleEmailInvoiceChange = (checked: boolean) => {
    setBookingDetails({ emailInvoice: checked });
  };

  // Handle submit
  const handleSubmit = async () => {
    await submit();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
        <button
          type="button"
          onClick={() => setStep('options')}
          className="mb-2 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <PiArrowLeft className="h-4 w-4" />
          {t('back')}
        </button>

        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('confirmation.title')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t('confirmation.subtitle')}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <SimpleBar className="h-full">
          <motion.div
            variants={fadeVariants}
            initial="initial"
            animate="animate"
            className="space-y-6 p-6"
          >
            {/* Summary section */}
            <div className="rounded-xl bg-gray-50 p-4">
              <h3 className="mb-4 text-sm font-medium text-gray-700">
                {t('confirmation.summary')}
              </h3>
              <div className="space-y-4">
                <SummaryRow
                  icon={PiTag}
                  label={t('confirmation.lessonType')}
                  value={translatedProductName}
                />
                <SummaryRow
                  icon={PiUser}
                  label={t('confirmation.instructor')}
                  value={
                    bookingState.selectedInstructor
                      ? `${bookingState.selectedInstructor.firstName} ${bookingState.selectedInstructor.lastName}`
                      : '-'
                  }
                />
                <SummaryRow
                  icon={PiCalendarBlank}
                  label={t('confirmation.date')}
                  value={formattedDate || '-'}
                />
                <SummaryRow
                  icon={PiClock}
                  label={t('confirmation.time')}
                  value={
                    <span>
                      {formattedTime}
                      <span className="ml-2 text-sm text-gray-500">
                        ({units}{' '}
                        {units === 1 ? t('slots.unit') : t('slots.units')})
                      </span>
                    </span>
                  }
                />
                <SummaryRow
                  icon={PiCar}
                  label={t('confirmation.vehicle')}
                  value={bookingState.selectedVehicle?.name || '-'}
                />
              </div>
            </div>

            {/* Price breakdown */}
            <div className="rounded-xl bg-primary/5 p-4">
              <h3 className="mb-3 text-sm font-medium text-gray-700">
                {t('confirmation.priceBreakdown')}
              </h3>
              {priceBreakdown && (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      {units}x {translatedProductName}
                    </span>
                    <span className="text-gray-900">
                      {new Intl.NumberFormat('de-DE', {
                        style: 'currency',
                        currency: 'EUR',
                      }).format(priceBreakdown.subtotal)}
                    </span>
                  </div>
                  {priceBreakdown.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>{t('confirmation.discount')}</span>
                      <span>
                        -
                        {new Intl.NumberFormat('de-DE', {
                          style: 'currency',
                          currency: 'EUR',
                        }).format(priceBreakdown.discount)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-2">
                    <div className="flex justify-between font-medium">
                      <span className="text-gray-900">
                        {t('confirmation.total')}
                      </span>
                      <span className="text-lg text-primary">
                        {formattedTotal}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Optional fields */}
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  <PiMapPin className="mr-1 inline h-4 w-4" />
                  {t('confirmation.pickupLocation')}
                </label>
                <Input
                  placeholder={t('confirmation.pickupPlaceholder')}
                  value={bookingState.pickupLocation}
                  onChange={handlePickupChange}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  <PiNote className="mr-1 inline h-4 w-4" />
                  {t('confirmation.notes')}
                </label>
                <Textarea
                  placeholder={t('confirmation.notesPlaceholder')}
                  value={bookingState.notes}
                  onChange={handleNotesChange}
                  rows={3}
                />
              </div>

              <div className="flex items-center gap-2">
                <CheckboxComponent
                  checked={bookingState.emailInvoice}
                  value={bookingState.emailInvoice}
                  onChange={handleEmailInvoiceChange}
                  label={t('confirmation.emailInvoice')}
                />
                <PiEnvelope className="h-4 w-4 text-gray-700" />
              </div>
            </div>

            {/* Cancellation policy */}
            <div className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-700 dark:bg-yellow-600/30 dark:text-yellow-500">
              <p className="font-medium">
                {t('confirmation.cancellationPolicy')}
              </p>
              <p className="mt-1 text-yellow-600">
                {t('confirmation.cancellationText')}
              </p>
            </div>
          </motion.div>
        </SimpleBar>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4">
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setStep('options')}
          >
            {t('confirmation.editSelection')}
          </Button>
          <Button
            variant="solid"
            color="primary"
            className="flex-1"
            disabled={!isValid || isSubmitting}
            isLoading={isSubmitting}
            onClick={handleSubmit}
          >
            {t('confirmation.confirmBooking')}
          </Button>
        </div>
      </div>
    </div>
  );
}
