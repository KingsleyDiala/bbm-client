'use client';

import React from 'react';
import {
  PiEnvelope,
  PiCheckCircle,
  PiXCircle,
  PiWarningCircle,
  PiClock,
} from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import {
  useInvoiceReminders,
  useSendReminder,
} from '@/hooks/api/use-payment-reminders';
import {
  ReminderType,
  TPaymentReminder,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@heroui/react';
import cn from '@/utils/class-names';
import { format } from 'date-fns';

interface Props {
  invoiceId: string | undefined;
  studentId?: string;
  className?: string;
  compact?: boolean;
}

/**
 * ReminderHistory displays the payment reminder history for an invoice.
 * Shows what reminders have been sent and allows sending the next reminder.
 */
const ReminderHistory = ({
  invoiceId,
  studentId,
  className,
  compact = false,
}: Props): JSX.Element | null => {
  const t = useTranslations('creditTransactions');

  const { data: reminders, isLoading } = useInvoiceReminders(invoiceId);
  const sendReminder = useSendReminder();

  if (!invoiceId) return null;

  const getNextReminderType = (): ReminderType | null => {
    if (!reminders || reminders.length === 0) {
      return ReminderType.FIRST_REMINDER;
    }
    const sentTypes = reminders.map((r) => r.reminder_type);
    if (!sentTypes.includes(ReminderType.FIRST_REMINDER)) {
      return ReminderType.FIRST_REMINDER;
    }
    if (!sentTypes.includes(ReminderType.SECOND_REMINDER)) {
      return ReminderType.SECOND_REMINDER;
    }
    if (!sentTypes.includes(ReminderType.THIRD_REMINDER)) {
      return ReminderType.THIRD_REMINDER;
    }
    if (!sentTypes.includes(ReminderType.FINAL_NOTICE)) {
      return ReminderType.FINAL_NOTICE;
    }
    return null;
  };

  const handleSendReminder = (reminderType: ReminderType) => {
    sendReminder.mutate({ invoiceId, reminderType, studentId });
  };

  const getReminderIcon = (reminder: TPaymentReminder) => {
    if (reminder.reminder_type === ReminderType.FINAL_NOTICE) {
      return <PiWarningCircle className="h-5 w-5 text-red-500" />;
    }
    if (reminder.email_sent) {
      return <PiCheckCircle className="h-5 w-5 text-green-500" />;
    }
    return <PiXCircle className="h-5 w-5 text-gray-400" />;
  };

  const getReminderColor = (type: ReminderType) => {
    switch (type) {
      case ReminderType.FIRST_REMINDER:
        return 'border-yellow-200 bg-yellow-50';
      case ReminderType.SECOND_REMINDER:
        return 'border-orange-200 bg-orange-50';
      case ReminderType.THIRD_REMINDER:
        return 'border-red-200 bg-red-50';
      case ReminderType.FINAL_NOTICE:
        return 'border-red-300 bg-red-100';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const nextReminder = getNextReminderType();

  if (compact) {
    // Compact version for inline display
    return (
      <div className={cn('flex items-center gap-2', className)}>
        {isLoading ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
        ) : reminders && reminders.length > 0 ? (
          <div className="flex items-center gap-1">
            {reminders.map((reminder, idx) => (
              <Tooltip
                key={idx}
                content={`${t(
                  `reminders.reminderTypes.${reminder.reminder_type}`
                )} - ${
                  reminder.sent_at
                    ? format(new Date(reminder.sent_at), 'MMM d, yyyy')
                    : 'Not sent'
                }`}
              >
                <div
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
                    reminder.reminder_type === ReminderType.FIRST_REMINDER &&
                      'bg-yellow-100 text-yellow-700',
                    reminder.reminder_type === ReminderType.SECOND_REMINDER &&
                      'bg-orange-100 text-orange-700',
                    reminder.reminder_type === ReminderType.THIRD_REMINDER &&
                      'bg-red-100 text-red-700',
                    reminder.reminder_type === ReminderType.FINAL_NOTICE &&
                      'bg-red-200 text-red-800'
                  )}
                >
                  {idx + 1}
                </div>
              </Tooltip>
            ))}
          </div>
        ) : (
          <span className="text-xs text-gray-500">
            {t('reminders.noReminders')}
          </span>
        )}
      </div>
    );
  }

  // Full version
  return (
    <div
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4',
        className
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PiEnvelope className="h-5 w-5 text-gray-600" />
          <h4 className="text-sm font-semibold text-gray-800">
            {t('reminders.reminderHistory')}
          </h4>
        </div>
        {nextReminder && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSendReminder(nextReminder)}
            disabled={sendReminder.isPending}
            className="flex items-center gap-1"
          >
            <PiEnvelope className="h-4 w-4" />
            {t(`reminders.reminderTypes.${nextReminder}`)}
          </Button>
        )}
      </div>

      {/* Reminder Timeline */}
      {isLoading ? (
        <div className="flex items-center justify-center py-6">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
        </div>
      ) : reminders && reminders.length > 0 ? (
        <div className="space-y-3">
          {reminders.map((reminder, idx) => (
            <div
              key={idx}
              className={cn(
                'flex items-center justify-between rounded-lg border p-3',
                getReminderColor(reminder.reminder_type)
              )}
            >
              <div className="flex items-center gap-3">
                {getReminderIcon(reminder)}
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {t(`reminders.reminderTypes.${reminder.reminder_type}`)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t(`reminders.reminderTimeline.${reminder.reminder_type}`)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {reminder.sent_at ? (
                  <>
                    <p className="text-sm font-medium text-gray-800">
                      {format(new Date(reminder.sent_at), 'MMM d, yyyy')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(reminder.sent_at), 'HH:mm')}
                    </p>
                  </>
                ) : (
                  <span className="text-xs text-gray-400">Not sent</span>
                )}
              </div>
            </div>
          ))}

          {/* Booking Restriction Warning */}
          {reminders.some(
            (r) => r.reminder_type === ReminderType.FINAL_NOTICE
          ) && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
              <div className="flex items-start gap-2">
                <PiWarningCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                <div>
                  <p className="text-sm font-medium text-red-800">
                    {t('reminders.bookingRestricted')}
                  </p>
                  <p className="mt-1 text-xs text-red-700">
                    {t('reminders.bookingRestrictedDescription')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 py-6 text-center">
          <PiClock className="mb-2 h-8 w-8 text-gray-400" />
          <p className="text-sm font-medium text-gray-600">
            {t('reminders.noReminders')}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {t('reminders.noRemindersDescription')}
          </p>
        </div>
      )}
    </div>
  );
};

export default ReminderHistory;
