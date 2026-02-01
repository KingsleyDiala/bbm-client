'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import Select from '@/components/ui/select-dropdown';
import type { SelectOption } from '@/components/ui/select';
import { PiCheckCircleBold, PiX } from 'react-icons/pi';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';
import {
  standaloneInvoiceApiHelper,
  StandaloneInvoiceWithRelations,
} from '@/data/api/helper/standalone/invoice-data';
import { useStackedModal } from '../modal-views/modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { formatCurrencyValue } from '@/utils/format-currency';

const paymentMethodOptions: SelectOption[] = [
  { value: 'bank_transfer', name: 'Banküberweisung' },
  { value: 'cash', name: 'Bargeld' },
  { value: 'credit_card', name: 'Kreditkarte' },
  { value: 'paypal', name: 'PayPal' },
  { value: 'stripe', name: 'Stripe' },
  { value: 'other', name: 'Sonstige' },
];

interface MarkPaidModalProps {
  invoice: StandaloneInvoiceWithRelations;
  businessId: string;
  onSuccess?: () => void;
}

export default function MarkPaidModal({
  invoice,
  businessId,
  onSuccess,
}: MarkPaidModalProps) {
  const t = useTranslations('standalone-invoice');
  const { closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('bank_transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [amount, setAmount] = useState(
    invoice.balance_due?.toString() || invoice.total_amount?.toString() || ''
  );

  const handleSubmit = async () => {
    if (!paymentMethod) {
      showError(t('errors.paymentMethodRequired'), {
        title: t('error')
      });
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      showError(t('errors.invalidAmount'), {
        title: t('error')
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await standaloneInvoiceApiHelper.markPaid(invoice.id, {
        business_id: businessId,
        payment_method: paymentMethod,
        payment_reference: paymentReference || undefined,
        amount: amountNum,
      });

      toast.success(response.data.message || t('success.markedPaid'));

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoice.id],
      });

      onSuccess?.();
      closeModal();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : t('errors.markPaidFailed');
      showError(errorMessage, {
        title: t('error')
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircleBold className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('actions.markPaid')}
            </Title>
            <Text className="text-sm text-gray-500">
              {invoice.invoice_number_formatted}
            </Text>
          </div>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          disabled={isLoading}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Invoice Summary */}
      <div className="mb-6 rounded-lg bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <Text className="text-sm text-gray-600">{t('total')}</Text>
          <Text className="text-lg font-semibold text-gray-900">
            {formatCurrencyValue(invoice.total_amount)} €
          </Text>
        </div>
        {invoice.amount_paid > 0 && (
          <div className="mt-2 flex items-center justify-between">
            <Text className="text-sm text-gray-600">
              {t('details.alreadyPaid')}
            </Text>
            <Text className="font-medium text-green-600">
              -{formatCurrencyValue(invoice.amount_paid)} €
            </Text>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-2">
          <Text className="text-sm font-medium text-gray-700">
            {t('details.balanceDue')}
          </Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatCurrencyValue(invoice.balance_due || invoice.total_amount)} €
          </Text>
        </div>
      </div>

      {/* Form Fields */}
      <div className="flex flex-col gap-4">
        {/* Payment Amount */}
        <div>
          <Input
            color="primary"
            label={t('form.paymentAmount')}
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            suffix="€"
            placeholder="0.00"
          />
        </div>

        {/* Payment Method */}
        <div>
          <Select
            name="paymentMethod"
            label={t('form.paymentMethod')}
            options={paymentMethodOptions}
            value={paymentMethod}
            onChange={(value) => setPaymentMethod(value as string)}
            returnType="string"
          />
        </div>

        {/* Payment Reference */}
        <div>
          <Input
            color="primary"
            label={t('form.paymentReference')}
            value={paymentReference}
            onChange={(e) => setPaymentReference(e.target.value)}
            placeholder={t('form.paymentReferencePlaceholder')}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={closeModal} disabled={isLoading}>
          {t('cancel')}
        </Button>
        <Button onClick={handleSubmit} isLoading={isLoading} color="success">
          <PiCheckCircleBold className="mr-1.5 h-4 w-4" />
          {t('actions.confirmPayment')}
        </Button>
      </div>
    </div>
  );
}
