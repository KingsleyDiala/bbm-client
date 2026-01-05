'use client';

/**
 * AppointmentOptionsStep - Choose Appointment Type
 *
 * Step in the booking wizard where admin can choose between:
 * - Direct appointment (creates immediately without approval)
 * - Request approval (requires approval from instructor/student)
 */

import React from 'react';
import { motion } from 'framer-motion';
import { useAtom, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import {
  PiCalendarCheckDuotone,
  PiHandshakeDuotone,
  PiChalkboardTeacherDuotone,
  PiUserCircleDuotone,
  PiClockDuotone,
  PiCheckCircleFill,
  PiArrowLeft,
} from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  bookingStateAtom,
  setStepAtom,
  setAdminRequestConfigAtom,
} from '@/store/booking';
import { fadeVariants } from '../animations';

// ============================================================================
// Main Component
// ============================================================================

export default function AppointmentOptionsStep() {
  const t = useTranslations('booking');

  // Atoms
  const [bookingState] = useAtom(bookingStateAtom);
  const setStep = useSetAtom(setStepAtom);
  const setAdminRequestConfig = useSetAtom(setAdminRequestConfigAtom);

  const { adminRequestConfig } = bookingState;
  const createAsRequest = adminRequestConfig.createAsRequest;
  const requiresInstructorApproval =
    adminRequestConfig.requiresInstructorApproval;
  const requiresStudentApproval = adminRequestConfig.requiresStudentApproval;

  // Handlers
  const handleSelectDirect = () => {
    setAdminRequestConfig({
      createAsRequest: false,
      requiresInstructorApproval: false,
      requiresStudentApproval: false,
    });
  };

  const handleSelectRequest = () => {
    setAdminRequestConfig({
      createAsRequest: true,
      requiresInstructorApproval: true,
      requiresStudentApproval: false,
    });
  };

  const handleInstructorApprovalToggle = () => {
    setAdminRequestConfig({
      requiresInstructorApproval: !requiresInstructorApproval,
    });
  };

  const handleStudentApprovalToggle = () => {
    setAdminRequestConfig({
      requiresStudentApproval: !requiresStudentApproval,
    });
  };

  const handleExpiresInHoursChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value >= 1 && value <= 168) {
      setAdminRequestConfig({ expiresInHours: value });
    }
  };

  // Validation - at least one approver required when creating as request
  const isValid =
    !createAsRequest || requiresInstructorApproval || requiresStudentApproval;

  // Handle navigation
  const handleContinue = () => {
    if (isValid) {
      setStep('confirm');
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
        <button
          type="button"
          onClick={() => setStep('datetime')}
          className="mb-2 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <PiArrowLeft className="h-4 w-4" />
          {t('back')}
        </button>

        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('appointmentOptions.title')}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t('appointmentOptions.description')}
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
            {/* Option Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Direct Appointment Card */}
              <button
                type="button"
                onClick={handleSelectDirect}
                className={cn(
                  'group relative flex flex-col items-center rounded-xl border-2 p-6 text-left transition-all duration-200',
                  !createAsRequest
                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                    : 'border-gray-200 bg-gray-0 hover:border-gray-300 hover:bg-gray-50'
                )}
              >
                {/* Selected Indicator */}
                {!createAsRequest && (
                  <div className="absolute right-3 top-3">
                    <PiCheckCircleFill className="h-6 w-6 text-primary" />
                  </div>
                )}

                {/* Icon */}
                <div
                  className={cn(
                    'mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-colors',
                    !createAsRequest
                      ? 'bg-primary/10 text-primary'
                      : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                  )}
                >
                  <PiCalendarCheckDuotone className="h-8 w-8" />
                </div>

                {/* Title */}
                <h5
                  className={cn(
                    'mb-2 text-base font-semibold',
                    !createAsRequest ? 'text-primary' : 'text-gray-900'
                  )}
                >
                  {t('appointmentOptions.directAppointment')}
                </h5>

                {/* Description */}
                <p className="text-center text-sm text-gray-500">
                  {t('appointmentOptions.directDescription')}
                </p>

                {/* Features */}
                <ul className="mt-4 space-y-2 text-xs text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {t('appointmentOptions.directFeature1')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    {t('appointmentOptions.directFeature2')}
                  </li>
                </ul>
              </button>

              {/* Request Approval Card */}
              <button
                type="button"
                onClick={handleSelectRequest}
                className={cn(
                  'group relative flex flex-col items-center rounded-xl border-2 p-6 text-left transition-all duration-200',
                  createAsRequest
                    ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200 dark:bg-amber-800 dark:ring-amber-900'
                    : 'border-gray-200 bg-gray-0 hover:border-gray-300 hover:bg-gray-50'
                )}
              >
                {/* Selected Indicator */}
                {createAsRequest && (
                  <div className="absolute right-3 top-3">
                    <PiCheckCircleFill className="h-6 w-6 text-amber-500" />
                  </div>
                )}

                {/* Icon */}
                <div
                  className={cn(
                    'mb-4 flex h-16 w-16 items-center justify-center rounded-full transition-colors',
                    createAsRequest
                      ? 'bg-amber-100 text-amber-600'
                      : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                  )}
                >
                  <PiHandshakeDuotone className="h-8 w-8" />
                </div>

                {/* Title */}
                <h5
                  className={cn(
                    'mb-2 text-base font-semibold',
                    createAsRequest ? 'text-amber-700' : 'text-gray-900'
                  )}
                >
                  {t('appointmentOptions.requestApproval')}
                </h5>

                {/* Description */}
                <p className="text-center text-sm text-gray-500 dark:text-gray-700">
                  {t('appointmentOptions.requestDescription')}
                </p>

                {/* Features */}
                <ul className="mt-4 space-y-2 text-xs text-gray-600 dark:text-gray-800">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {t('appointmentOptions.requestFeature1')}
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    {t('appointmentOptions.requestFeature2')}
                  </li>
                </ul>
              </button>
            </div>

            {/* Approval Configuration - Only shown when request is selected */}
            {createAsRequest && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-700 dark:bg-transparent">
                <h5 className="mb-4 flex items-center gap-2 font-medium text-amber-800">
                  <PiHandshakeDuotone className="h-5 w-5" />
                  {t('appointmentOptions.approvalSettings')}
                </h5>

                <p className="mb-4 text-sm text-amber-700">
                  {t('appointmentOptions.whoMustApprove')}
                </p>

                {/* Approver Selection Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Instructor Approval */}
                  <button
                    type="button"
                    onClick={handleInstructorApprovalToggle}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border-2 p-4 transition-all',
                      requiresInstructorApproval
                        ? 'border-amber-500 bg-amber-100'
                        : 'border-gray-200 bg-gray-0 hover:border-gray-300'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full',
                        requiresInstructorApproval
                          ? 'bg-amber-200 text-amber-700'
                          : 'bg-gray-100 text-gray-500'
                      )}
                    >
                      <PiChalkboardTeacherDuotone className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p
                        className={cn(
                          'font-medium',
                          requiresInstructorApproval
                            ? 'text-amber-800'
                            : 'text-gray-700'
                        )}
                      >
                        {t('appointmentOptions.instructor')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('appointmentOptions.instructorMustConfirm')}
                      </p>
                    </div>
                    {requiresInstructorApproval && (
                      <PiCheckCircleFill className="h-5 w-5 text-amber-600" />
                    )}
                  </button>

                  {/* Student Approval */}
                  <button
                    type="button"
                    onClick={handleStudentApprovalToggle}
                    className={cn(
                      'flex items-center gap-3 rounded-lg border-2 p-4 transition-all',
                      requiresStudentApproval
                        ? 'border-amber-500 bg-amber-100'
                        : 'border-gray-200 bg-gray-0 hover:border-gray-300'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full',
                        requiresStudentApproval
                          ? 'bg-amber-200 text-amber-700'
                          : 'bg-gray-100 text-gray-500'
                      )}
                    >
                      <PiUserCircleDuotone className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p
                        className={cn(
                          'font-medium',
                          requiresStudentApproval
                            ? 'text-amber-800'
                            : 'text-gray-700'
                        )}
                      >
                        {t('appointmentOptions.student')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t('appointmentOptions.studentMustConfirm')}
                      </p>
                    </div>
                    {requiresStudentApproval && (
                      <PiCheckCircleFill className="h-5 w-5 text-amber-600" />
                    )}
                  </button>
                </div>

                {/* Validation error if neither is selected */}
                {!requiresInstructorApproval && !requiresStudentApproval && (
                  <p className="mt-3 text-sm text-red-600">
                    {t('appointmentOptions.atLeastOneApprover')}
                  </p>
                )}

                {/* Both selected info */}
                {requiresInstructorApproval && requiresStudentApproval && (
                  <p className="mt-3 text-sm text-gray-600">
                    {t('appointmentOptions.bothMustApprove')}
                  </p>
                )}

                {/* Expiration Time */}
                <div className="mt-4 border-t border-amber-200 pt-4">
                  <div className="flex items-center gap-3">
                    <PiClockDuotone className="h-5 w-5 text-gray-600" />
                    <span className="text-sm font-medium text-gray-800">
                      {t('appointmentOptions.expirationTime')}
                    </span>
                  </div>
                  <p className="mb-3 mt-1 text-xs text-gray-700">
                    {t('appointmentOptions.expirationDescription')}
                  </p>

                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      min={1}
                      max={168}
                      value={adminRequestConfig.expiresInHours}
                      onChange={handleExpiresInHoursChange}
                      className="w-24"
                    />
                    <span className="text-sm text-gray-700">
                      {t('appointmentOptions.hours')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Box */}
            <div
              className={cn(
                'rounded-lg border p-4',
                createAsRequest
                  ? 'border-amber-200 bg-amber-50 dark:border-amber-400 dark:bg-amber-800'
                  : 'border-green-200 bg-green-50'
              )}
            >
              <p
                className={cn(
                  'text-sm font-medium',
                  createAsRequest
                    ? 'text-amber-800 dark:text-amber-50'
                    : 'text-green-800'
                )}
              >
                {createAsRequest
                  ? t('appointmentOptions.summaryRequest')
                  : t('appointmentOptions.summaryDirect')}
              </p>
              <p
                className={cn(
                  'mt-1 text-xs',
                  createAsRequest
                    ? 'text-amber-600 dark:text-amber-100'
                    : 'text-green-600'
                )}
              >
                {createAsRequest
                  ? requiresInstructorApproval && requiresStudentApproval
                    ? t('appointmentOptions.summaryBothApprovers')
                    : requiresInstructorApproval
                    ? t('appointmentOptions.summaryInstructorOnly')
                    : requiresStudentApproval
                    ? t('appointmentOptions.summaryStudentOnly')
                    : t('appointmentOptions.summaryNoApprover')
                  : t('appointmentOptions.summaryDirectDetail')}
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
            onClick={() => setStep('datetime')}
          >
            {t('back')}
          </Button>
          <Button
            variant="solid"
            color="primary"
            className="flex-1"
            disabled={!isValid}
            onClick={handleContinue}
          >
            {t('appointmentOptions.continue')}
          </Button>
        </div>
      </div>
    </div>
  );
}
