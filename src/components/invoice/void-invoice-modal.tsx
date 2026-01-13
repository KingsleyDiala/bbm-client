'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@heroui/react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useVoidInvoice } from '@/hooks/api/use-invoice-lifecycle';
import {
  useBlockedTransaction,
  parseBlockedTransactionError,
} from '@/hooks/use-blocked-transaction';
import { useForm, Controller } from 'react-hook-form';
import { PiWarningCircle } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface VoidInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoiceId: string;
  studentId?: string;
  invoiceNumber: string;
}

interface VoidFormData {
  reason: string;
}

/**
 * VoidInvoiceModal - Modal for voiding an invoice with a required reason
 */
const VoidInvoiceModal = ({
  isOpen,
  onClose,
  invoiceId,
  studentId,
  invoiceNumber,
}: VoidInvoiceModalProps): JSX.Element => {
  const t = useTranslations('invoice');
  const voidInvoice = useVoidInvoice();
  const { showBlockedTransaction } = useBlockedTransaction();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<VoidFormData>({
    defaultValues: {
      reason: '',
    },
  });

  const onSubmit = async (data: VoidFormData) => {
    voidInvoice.mutate(
      {
        invoiceId,
        data: { reason: data.reason },
        studentId,
      },
      {
        onSuccess: () => {
          reset();
          onClose();
        },
        onError: (error) => {
          // Check if this is a blocked transaction error (reconciliation mismatch)
          const blockedError = parseBlockedTransactionError(error);
          if (blockedError) {
            showBlockedTransaction(blockedError, () => onSubmit(data));
            onClose();
          }
          // Other errors are handled by the hook with toast
        },
      }
    );
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const isLoading = voidInvoice.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      backdrop="blur"
      classNames={{
        base: 'bg-gray-0',
        backdrop: 'bg-gray-1000/50',
      }}
    >
      <ModalHeader className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <PiWarningCircle className="h-6 w-6 text-red-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t('voidModal.title')}
          </h3>
          <p className="mt-1 text-sm text-gray-600">
            {t('voidModal.subtitle', { invoiceNumber })}
          </p>
        </div>
      </ModalHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <ModalBody className="py-6">
          <div className="space-y-4">
            {/* Warning message */}
            <div
              className={cn(
                'flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4'
              )}
            >
              <PiWarningCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
              <p className="text-sm text-gray-700">
                {t('voidModal.warningMessage')}
              </p>
            </div>

            {/* Invoice Number Display */}
            <div className="rounded-lg bg-gray-50 p-4">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {t('voidModal.invoiceNumber')}:
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {invoiceNumber}
                </span>
              </div>
            </div>

            {/* Reason Textarea */}
            <Controller
              control={control}
              name="reason"
              rules={{
                required: t('voidModal.reasonRequired'),
                maxLength: {
                  value: 500,
                  message: t('voidModal.reasonMaxLength'),
                },
                validate: (value) =>
                  value.trim().length > 0 || t('voidModal.reasonRequired'),
              }}
              render={({ field: { onChange, value } }) => (
                <Textarea
                  name="reason"
                  value={value}
                  onChange={onChange}
                  label={t('voidModal.reasonLabel')}
                  placeholder={t('voidModal.reasonPlaceholder')}
                  className="w-full [&>.ql-container_.ql-editor]:min-h-[120px]"
                  labelClassName="font-medium text-gray-700 mb-1.5"
                  error={errors?.reason?.message as string}
                  disabled={isLoading}
                />
              )}
            />

            <p className="text-xs text-gray-500">
              {t('voidModal.characterCount', {
                current: control._formValues.reason?.length || 0,
                max: 500,
              })}
            </p>
          </div>
        </ModalBody>

        <ModalFooter className="border-t border-gray-200 pt-4">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
            type="button"
          >
            {t('voidModal.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? t('voidModal.voiding') : t('voidModal.confirm')}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};

export default VoidInvoiceModal;
