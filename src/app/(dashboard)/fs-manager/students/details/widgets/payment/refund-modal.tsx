'use client';

import React, { useState, useMemo } from 'react';
import { PiArrowCounterClockwise, PiWarningCircle } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { useRefund } from '@/hooks/api/use-credit-transactions';
import {
  useBlockedTransaction,
  parseBlockedTransactionError,
} from '@/hooks/use-blocked-transaction';
import { Button } from '@/components/ui/button';
import { Textarea } from 'rizzui';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';

interface Props {
  transaction: TCreditTransaction;
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * RefundModal - Form for processing a full refund of a transaction
 */
const RefundModal = ({
  transaction,
  onClose,
  onSuccess,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const refundMutation = useRefund();
  const { showBlockedTransaction } = useBlockedTransaction();

  // Calculate already refunded amount
  const alreadyRefunded = useMemo(() => {
    if (!transaction.refund_transactions?.length) return 0;
    return transaction.refund_transactions.reduce(
      (sum, refund) => sum + Number(refund.amount),
      0
    );
  }, [transaction.refund_transactions]);

  const originalAmount = Math.abs(Number(transaction.amount));
  const refundAmount = originalAmount - alreadyRefunded;

  const [reason, setReason] = useState<string>('');

  const isFullyRefunded = refundAmount <= 0;

  const handleSubmit = async () => {
    try {
      await refundMutation.mutateAsync({
        transactionId: transaction.id,
        studentId: transaction.student_id ?? '',
        data: {
          amount: refundAmount,
          reason: reason.trim() || undefined,
        },
      });
      onSuccess?.();
      onClose();
    } catch (error) {
      // Check if this is a blocked transaction error (reconciliation mismatch)
      const blockedError = parseBlockedTransactionError(error);
      if (blockedError) {
        showBlockedTransaction(blockedError, handleSubmit);
        onClose();
        return;
      }
      // Other errors are handled by the hook with toast
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
          <PiArrowCounterClockwise className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {t('refund.title')}
          </h2>
          <p className="text-sm text-gray-500">{t('refund.description')}</p>
        </div>
      </div>

      {/* Transaction Info */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">{t('form.description')}</span>
            <p className="font-medium text-gray-900">
              {transaction.description || '-'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">{t('form.originalAmount')}</span>
            <p className="font-medium text-gray-900">
              {convertToDecimalPlaces(originalAmount)} €
            </p>
          </div>
        </div>
      </div>

      {/* Refund Amount Display */}
      {!isFullyRefunded && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-orange-800">
              {t('refund.refundAmount')}
            </span>
            <span className="text-lg font-semibold text-orange-900">
              {convertToDecimalPlaces(refundAmount)} €
            </span>
          </div>
        </div>
      )}

      {/* Fully Refunded Warning */}
      {isFullyRefunded && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <PiWarningCircle className="h-5 w-5 text-red-500" />
          <p className="text-sm text-red-700">
            {t('refund.alreadyFullyRefunded')}
          </p>
        </div>
      )}

      {/* Form */}
      {!isFullyRefunded && (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('form.refundReason')}
          </label>
          <Textarea
            color="primary"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            placeholder={t('form.refundReasonPlaceholder')}
            className="w-full"
            rows={3}
          />
          <p className="mt-1 text-xs text-gray-500">
            {reason.length}/500 {t('form.characters')}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('actions.cancel')}
        </Button>
        {!isFullyRefunded && (
          <Button
            variant="solid"
            color="warning"
            onClick={handleSubmit}
            disabled={refundMutation.isPending}
            isLoading={refundMutation.isPending}
          >
            {t('actions.refund')} ({convertToDecimalPlaces(refundAmount)} €)
          </Button>
        )}
      </div>
    </div>
  );
};

export default RefundModal;
