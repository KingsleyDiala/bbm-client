'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input, Textarea } from 'rizzui';
import { PiWarningOctagonFill, PiArrowRightBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import SelectDropdown from '@/components/ui/select-dropdown';
import cn from '@/utils/class-names';
import { useStripeRefund } from '@/hooks/api/use-stripe-refund';

interface StripeRefundModalProps {
  paymentIntentId: string;
  stripePaymentIntentId: string;
  amount: number;
  paidAt?: string;
  studentName?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const CONFIRM_WORD = 'REFUND';

type RefundReason = 'duplicate' | 'fraudulent' | 'requested_by_customer';

export default function StripeRefundModal({
  paymentIntentId,
  stripePaymentIntentId,
  amount,
  paidAt,
  studentName,
  onClose,
  onSuccess,
}: StripeRefundModalProps) {
  const t = useTranslations('common.stripeRefund');
  const tCommon = useTranslations('common');

  const [reason, setReason] = useState<RefundReason>('requested_by_customer');
  const [notes, setNotes] = useState('');
  const [confirmInput, setConfirmInput] = useState('');

  const refundMutation = useStripeRefund();

  const isConfirmed = confirmInput === CONFIRM_WORD;
  const isSubmitting = refundMutation.isPending;
  const canSubmit = isConfirmed && !isSubmitting;

  const formattedAmount = new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);

  const formattedDate = paidAt
    ? new Intl.DateTimeFormat('de-DE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(paidAt))
    : '—';

  const reasonOptions = [
    { name: t('reasonDuplicate'), value: 'duplicate' },
    { name: t('reasonFraudulent'), value: 'fraudulent' },
    { name: t('reasonRequested'), value: 'requested_by_customer' },
  ];

  const handleSubmit = async () => {
    if (!canSubmit) return;

    refundMutation.mutate(
      {
        paymentIntentId,
        amount,
        reason,
        destination: 'CARD',
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          onSuccess?.();
          onClose();
        },
      }
    );
  };

  return (
    <div className="flex max-h-[80vh] flex-col gap-5 overflow-y-auto p-1">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            'bg-red-50 dark:bg-red-950/30'
          )}
        >
          <PiWarningOctagonFill className="h-5 w-5 text-red-500 dark:text-red-400" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-1000">
            {t('title')}
          </h3>
          <p className="text-sm text-gray-500">{t('description')}</p>
        </div>
      </div>

      {/* Payment Details */}
      <div
        className={cn(
          'rounded-lg border p-4',
          'border-gray-200 bg-gray-50 dark:border-gray-400 dark:bg-gray-900/20'
        )}
      >
        <h4 className="mb-3 text-sm font-medium text-gray-700">
          {t('paymentDetails')}
        </h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-500">{t('paymentId')}</span>
            <p className="font-mono text-xs text-gray-1000">
              {stripePaymentIntentId}
            </p>
          </div>
          <div>
            <span className="text-gray-500">{t('amount')}</span>
            <p className="font-semibold text-gray-1000">{formattedAmount}</p>
          </div>
          <div>
            <span className="text-gray-500">{t('paidAt')}</span>
            <p className="text-gray-1000">{formattedDate}</p>
          </div>
          {studentName && (
            <div>
              <span className="text-gray-500">
                {t('student')}
              </span>
              <p className="text-gray-1000">{studentName}</p>
            </div>
          )}
        </div>
      </div>

      {/* Consequences Warning */}
      <div
        className={cn(
          'rounded-lg border p-4',
          'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'
        )}
      >
        <h4 className="mb-2 text-sm font-medium text-amber-800 dark:text-amber-200">
          {t('consequences')}
        </h4>
        <ul className="space-y-1.5 text-sm text-amber-700 dark:text-amber-300">
          <li className="flex items-start gap-2">
            <PiArrowRightBold className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('consequenceRefund', { amount: formattedAmount })}</span>
          </li>
          <li className="flex items-start gap-2">
            <PiArrowRightBold className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('consequenceRecord')}</span>
          </li>
          <li className="flex items-start gap-2">
            <PiArrowRightBold className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('consequenceEmail')}</span>
          </li>
          <li className="flex items-start gap-2 font-semibold">
            <PiArrowRightBold className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{t('consequenceIrreversible')}</span>
          </li>
        </ul>
      </div>

      {/* Reason Selector */}
      <div>
        <SelectDropdown
          name="refund-reason"
          label={t('reason')}
          options={reasonOptions}
          value={reason}
          onChange={(value) => setReason(value as RefundReason)}
        />
      </div>

      {/* Notes Field */}
      <div>
        <Textarea
          color="primary"
          label={t('notes')}
          placeholder={t('notesPlaceholder')}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full"
        />
      </div>

      {/* Type-to-Confirm */}
      <div>
        <label
          htmlFor="refund-confirm"
          className="mb-2 block text-sm font-medium"
        >
          {t('typeToConfirm')}
        </label>
        <Input
          color="primary"
          id="refund-confirm"
          placeholder={t('typeToConfirmPlaceholder')}
          value={confirmInput}
          onChange={(e) => setConfirmInput(e.target.value)}
          className={cn('font-mono')}
          autoComplete="off"
          autoFocus
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          {tCommon('cancel')}
        </Button>
        <Button
          color="danger"
          onClick={handleSubmit}
          disabled={!canSubmit}
          isLoading={isSubmitting}
        >
          {isSubmitting
            ? t('processing')
            : `${t('processRefund')} (${formattedAmount})`}
        </Button>
      </div>
    </div>
  );
}
