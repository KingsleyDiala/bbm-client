'use client';

import { Modal, ModalBody, ModalFooter, ModalHeader } from '@heroui/react';
import { Button } from '@/components/ui/button';
import { PiCheckCircle, PiEnvelope } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { useFinalizeInvoice } from '@/hooks/api/use-invoice-lifecycle';

interface FinalizeInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  studentId?: string;
  invoiceNumber: string;
}

export default function FinalizeInvoiceModal({
  isOpen,
  onClose,
  invoiceId,
  studentId,
  invoiceNumber,
}: FinalizeInvoiceModalProps) {
  const t = useTranslations('invoice');
  const finalizeInvoice = useFinalizeInvoice();

  const handleConfirm = async () => {
    finalizeInvoice.mutate(
      { invoiceId, studentId },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const isLoading = finalizeInvoice.isLoading;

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
      <ModalHeader className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
          <PiCheckCircle className="h-6 w-6 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t('finalize.confirmTitle')}
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            {t('finalize.confirmDescription')}
          </p>
        </div>
      </ModalHeader>

      <ModalBody className="py-6">
        <div className="space-y-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-0">
                <PiEnvelope className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {t('finalize.emailWillBeSent')}
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  {t('finalize.invoiceLabel')}: {invoiceNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm text-gray-700">{t('finalize.description')}</p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter className="border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          {t('voidModal.cancel')}
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isLoading}
          className="bg-green-600 hover:bg-green-700"
        >
          {isLoading ? t('finalize.finalizing') : t('actions.finalize')}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
