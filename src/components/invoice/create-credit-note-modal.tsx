'use client';

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@heroui/react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useCreateCreditNote } from '@/hooks/api/use-invoice-lifecycle';
import {
  useBlockedTransaction,
  parseBlockedTransactionError,
} from '@/hooks/use-blocked-transaction';
import { PiReceipt } from 'react-icons/pi';

interface CreateCreditNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  studentId?: string;
  invoiceNumber: string;
  totalAmount: number;
}

/**
 * CreateCreditNoteModal for creating credit notes for invoices.
 * Allows users to specify a reason for the credit note and confirms the action.
 */
const CreateCreditNoteModal = ({
  isOpen,
  onClose,
  invoiceId,
  studentId,
  invoiceNumber,
  totalAmount,
}: CreateCreditNoteModalProps): JSX.Element => {
  const t = useTranslations('invoice');
  const tCommon = useTranslations('common');
  const createCreditNote = useCreateCreditNote();
  const { showBlockedTransaction } = useBlockedTransaction();

  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    if (!reason.trim()) {
      setError(t('creditNote.reasonRequired'));
      return false;
    }
    if (reason.length > 500) {
      setError(t('creditNote.reasonMaxLength'));
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    createCreditNote.mutate(
      {
        invoiceId,
        data: { reason },
        studentId,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (error) => {
          // Check if this is a blocked transaction error (reconciliation mismatch)
          const blockedError = parseBlockedTransactionError(error);
          if (blockedError) {
            showBlockedTransaction(blockedError, handleSubmit);
            onClose();
          }
          // Other errors are handled by the hook with toast
        },
      }
    );
  };

  const handleReasonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setReason(e.target.value);
    if (error) {
      setError('');
    }
  };

  const isLoading = createCreditNote.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      backdrop="blur"
      classNames={{
        base: 'bg-gray-0',
        backdrop: 'bg-gray-1000/50',
      }}
    >
      <ModalHeader className="border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiReceipt className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {t('creditNote.title')}
            </h3>
            <p className="text-sm text-gray-500">
              {t('creditNote.description')}
            </p>
          </div>
        </div>
      </ModalHeader>

      <ModalBody className="py-4">
        <div className="space-y-4">
          {/* Original Invoice Details */}
          <div className="rounded-lg bg-gray-50 p-4">
            <h4 className="mb-3 text-sm font-medium text-gray-700">
              {t('creditNote.originalInvoice')}
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  {t('fields.invoiceNumber')}:
                </span>
                <span className="text-sm font-medium text-gray-900">
                  {invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  {t('fields.totalAmount')}:
                </span>
                <span className="text-sm font-medium text-gray-900">
                  {Number(totalAmount).toFixed(2)} €
                </span>
              </div>
            </div>
          </div>

          {/* Reason Textarea */}
          <div>
            <Textarea
              label={t('fields.reason')}
              placeholder={t('creditNote.reasonPlaceholder')}
              value={reason}
              onChange={handleReasonChange}
              rows={4}
              maxLength={500}
              error={error}
              className="w-full"
            />
            <div className="mt-1 flex justify-between">
              <span className="text-xs text-red-500">{error}</span>
              <span className="text-xs text-gray-500">{reason.length}/500</span>
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter className="border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          {tCommon('cancel')}
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading ? t('creditNote.creating') : t('actions.createCreditNote')}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default CreateCreditNoteModal;
