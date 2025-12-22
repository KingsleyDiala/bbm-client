'use client';

import React, { useState, useMemo } from 'react';
import {
  PiWarningCircle,
  PiEnvelope,
  PiLockOpen,
  PiMagnifyingGlass,
  PiX,
} from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import {
  useOverdueInvoices,
  useClearRestriction,
  useSendReminder,
} from '@/hooks/api/use-payment-reminders';
import { ReminderType } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { Button } from '@/components/ui/button';
import { Input } from '@heroui/react';
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from '@heroui/react';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import cn from '@/utils/class-names';
import { format, differenceInDays } from 'date-fns';

interface Props {
  className?: string;
}

/**
 * OverdueInvoicesView displays all overdue invoices across the school.
 * Visible to all staff members, allows sending reminders and clearing restrictions.
 */
const OverdueInvoicesView = ({ className }: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  );
  const [clearReason, setClearReason] = useState('');

  const { isOpen, onOpen, onClose } = useDisclosure();

  const { data, isLoading, isError } = useOverdueInvoices();
  const sendReminder = useSendReminder();
  const clearRestriction = useClearRestriction();

  // Filter invoices by search query
  const filteredInvoices = useMemo(() => {
    if (!data?.invoices) return [];
    if (!searchQuery.trim()) return data.invoices;

    const query = searchQuery.toLowerCase();
    return data.invoices.filter((invoice) => {
      const studentName = invoice.student
        ? `${invoice.student.first_name} ${invoice.student.last_name}`.toLowerCase()
        : '';
      const invoiceNumber =
        invoice.invoice_number?.toString().toLowerCase() || '';
      return studentName.includes(query) || invoiceNumber.includes(query);
    });
  }, [data?.invoices, searchQuery]);

  const handleSendReminder = (
    invoiceId: string,
    reminderType: ReminderType,
    studentId?: string
  ) => {
    sendReminder.mutate({ invoiceId, reminderType, studentId });
  };

  const handleClearRestriction = () => {
    if (selectedStudentId && clearReason.trim()) {
      clearRestriction.mutate(
        { studentId: selectedStudentId, reason: clearReason },
        {
          onSuccess: () => {
            onClose();
            setClearReason('');
            setSelectedStudentId(null);
          },
        }
      );
    }
  };

  const openClearModal = (studentId: string) => {
    setSelectedStudentId(studentId);
    onOpen();
  };

  const getDaysOverdue = (dueDate: Date | string) => {
    const date = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
    return differenceInDays(new Date(), date);
  };

  const getNextReminderType = (
    currentReminders: any[]
  ): ReminderType | null => {
    if (!currentReminders || currentReminders.length === 0) {
      return ReminderType.FIRST_REMINDER;
    }
    const sentTypes = currentReminders.map((r) => r.reminder_type);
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
    return null; // All reminders sent
  };

  const getReminderBadgeColor = (type: ReminderType) => {
    switch (type) {
      case ReminderType.FIRST_REMINDER:
        return 'bg-yellow-100 text-yellow-700';
      case ReminderType.SECOND_REMINDER:
        return 'bg-orange-100 text-orange-700';
      case ReminderType.THIRD_REMINDER:
        return 'bg-red-100 text-red-700';
      case ReminderType.FINAL_NOTICE:
        return 'bg-red-200 text-red-800';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('reminders.overdueInvoices')}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t('reminders.description')}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Input
            placeholder="Search by student or invoice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            startContent={
              <PiMagnifyingGlass className="h-4 w-4 text-gray-400" />
            }
            endContent={
              searchQuery && (
                <button onClick={() => setSearchQuery('')}>
                  <PiX className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                </button>
              )
            }
            classNames={{
              input: 'text-sm',
              inputWrapper: 'bg-white border border-gray-200',
            }}
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <PiWarningCircle className="mx-auto mb-2 h-8 w-8 text-red-500" />
          <p className="text-sm text-red-700">
            {t('reminders.errors.fetchOverdueFailed')}
          </p>
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 py-16 text-center">
          <PiEnvelope className="mx-auto mb-3 h-12 w-12 text-gray-400" />
          <h3 className="text-lg font-medium text-gray-700">
            {t('reminders.noOverdue')}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {t('reminders.noOverdueDescription')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInvoices.map((invoice) => {
            const daysOverdue = getDaysOverdue(invoice.due_date);
            const nextReminder = getNextReminderType(invoice.reminders);

            return (
              <div
                key={invoice.id}
                className={cn(
                  'rounded-lg border bg-white p-4 shadow-sm transition-all hover:shadow-md',
                  invoice.is_booking_restricted && 'border-red-200 bg-red-50/30'
                )}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  {/* Invoice Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          {invoice.student
                            ? `${invoice.student.first_name} ${invoice.student.last_name}`
                            : 'Unknown Student'}
                        </p>
                        <p className="text-sm text-gray-500">
                          Invoice: {invoice.invoice_number}
                        </p>
                      </div>
                      {invoice.is_booking_restricted && (
                        <span className="flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          <PiWarningCircle className="h-3 w-3" />
                          {t('reminders.bookingRestricted')}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-gray-600">
                        Due: {format(new Date(invoice.due_date), 'MMM d, yyyy')}
                      </span>
                      <span className="font-medium text-red-600">
                        {daysOverdue} {t('reminders.daysOverdue')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {convertToDecimalPlaces(invoice.total_amount)} €
                      </span>
                    </div>

                    {/* Reminder History */}
                    {invoice.reminders && invoice.reminders.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {invoice.reminders.map((reminder, idx) => (
                          <span
                            key={idx}
                            className={cn(
                              'rounded-full px-2 py-0.5 text-xs font-medium',
                              getReminderBadgeColor(reminder.reminder_type)
                            )}
                          >
                            {t(
                              `reminders.reminderTypes.${reminder.reminder_type}`
                            )}
                            {reminder.sent_at && (
                              <span className="ml-1 opacity-75">
                                ({format(new Date(reminder.sent_at), 'MMM d')})
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Send Next Reminder */}
                    {nextReminder && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleSendReminder(
                            invoice.id,
                            nextReminder,
                            invoice.student_id ?? undefined
                          )
                        }
                        disabled={sendReminder.isLoading}
                        className="flex items-center gap-1"
                      >
                        <PiEnvelope className="h-4 w-4" />
                        {t(`reminders.reminderTypes.${nextReminder}`)}
                      </Button>
                    )}

                    {/* Clear Restriction (if restricted) */}
                    {invoice.is_booking_restricted && invoice.student_id && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openClearModal(invoice.student_id!)}
                        className="flex items-center gap-1 border-green-200 text-green-700 hover:bg-green-50"
                      >
                        <PiLockOpen className="h-4 w-4" />
                        {t('reminders.clearRestriction')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Clear Restriction Modal */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="md"
        backdrop="blur"
        classNames={{
          base: 'bg-white',
          backdrop: 'bg-black/50',
        }}
      >
        <ModalHeader className="border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <PiLockOpen className="h-5 w-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t('reminders.clearRestriction')}
            </h3>
          </div>
        </ModalHeader>

        <ModalBody className="py-4">
          <p className="mb-4 text-sm text-gray-600">
            {t('reminders.clearRestrictionReason')}
          </p>
          <textarea
            value={clearReason}
            onChange={(e) => setClearReason(e.target.value)}
            placeholder="e.g., Payment received via bank transfer"
            className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            rows={3}
          />
        </ModalBody>

        <ModalFooter className="border-t border-gray-200 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleClearRestriction}
            disabled={!clearReason.trim() || clearRestriction.isLoading}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            {clearRestriction.isLoading
              ? 'Processing...'
              : t('reminders.clearRestriction')}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default OverdueInvoicesView;
