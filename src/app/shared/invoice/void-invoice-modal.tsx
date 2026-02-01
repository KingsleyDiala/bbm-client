'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ActionIcon } from '@/components/ui/action-icon';
import { PiXCircleBold, PiWarningCircleBold, PiX } from 'react-icons/pi';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';
import { routes } from '@/config/routes';
import {
  standaloneInvoiceApiHelper,
  StandaloneInvoiceWithRelations,
} from '@/data/api/helper/standalone/invoice-data';
import { useStackedModal } from '../modal-views/modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { formatCurrencyValue } from '@/utils/format-currency';

interface VoidInvoiceModalProps {
  invoice: StandaloneInvoiceWithRelations;
  businessId: string;
  redirectAfterVoid?: boolean;
  onSuccess?: () => void;
}

export default function VoidInvoiceModal({
  invoice,
  businessId,
  redirectAfterVoid = false,
  onSuccess,
}: VoidInvoiceModalProps) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const [isLoading, setIsLoading] = useState(false);
  const [reason, setReason] = useState('');

  const handleSubmit = async () => {
    if (!reason.trim()) {
      showError(t('errors.voidReasonRequired'), {
        title: t('error')
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await standaloneInvoiceApiHelper.void(invoice.id, {
        business_id: businessId,
        reason: reason.trim(),
      });

      toast.success(response.data.message || t('success.voided'));

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICES],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoice.id],
      });

      onSuccess?.();
      closeModal();

      // Optionally redirect to invoice list
      if (redirectAfterVoid) {
        router.push(routes.invoice.home);
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : t('errors.voidFailed');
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
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
            <PiXCircleBold className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('actions.voidInvoice')}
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

      {/* Warning Message */}
      <div className="mb-6 flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <PiWarningCircleBold className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-600" />
        <div>
          <Text className="font-medium text-yellow-800">
            {t('void.warningTitle')}
          </Text>
          <Text className="mt-1 text-sm text-yellow-700">
            {t('void.warningMessage')}
          </Text>
        </div>
      </div>

      {/* Invoice Summary */}
      <div className="mb-6 rounded-lg bg-gray-50 p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <Text className="text-gray-500">{t('details.customer')}</Text>
            <Text className="font-medium text-gray-900">
              {invoice.customer?.name || '-'}
            </Text>
          </div>
          <div>
            <Text className="text-gray-500">{t('total')}</Text>
            <Text className="font-medium text-gray-900">
              {formatCurrencyValue(invoice.total_amount)} €
            </Text>
          </div>
        </div>
      </div>

      {/* Reason Field */}
      <div className="mb-6">
        <Textarea
          color="primary"
          label={t('form.voidReason')}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t('form.voidReasonPlaceholder')}
          rows={3}
          required
        />
        <Text className="mt-1 text-xs text-gray-500">
          {t('form.voidReasonHelp')}
        </Text>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={closeModal} disabled={isLoading}>
          {t('cancel')}
        </Button>
        <Button
          color="danger"
          onClick={handleSubmit}
          isLoading={isLoading}
          disabled={!reason.trim()}
        >
          <PiXCircleBold className="mr-1.5 h-4 w-4" />
          {t('actions.confirmVoid')}
        </Button>
      </div>
    </div>
  );
}
