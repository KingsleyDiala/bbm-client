'use client';

import { useTranslations } from 'next-intl';
import {
  PiArrowClockwiseBold,
  PiWarningBold,
  PiEnvelopeBold,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { useResendPaymentLink } from '@/hooks/api/use-standalone-invoices';
import { useStackedModal } from '../modal-views/modal-stack';
import type { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';

interface ResendPaymentLinkModalProps {
  invoice: StandaloneInvoiceWithRelations;
  resendCount: number;
  isExpired: boolean;
}

const RESEND_WARNING_THRESHOLD = 3;

export default function ResendPaymentLinkModal({
  invoice,
  resendCount,
  isExpired,
}: ResendPaymentLinkModalProps) {
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');
  const { closeModal } = useStackedModal();
  const resendMutation = useResendPaymentLink();

  const showWarning = resendCount >= RESEND_WARNING_THRESHOLD;

  const handleResend = () => {
    resendMutation.mutate(invoice.id, {
      onSuccess: () => {
        closeModal();
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Title as="h4" className="font-semibold">
          {t('paymentLink.resend')}
        </Title>
        <Text className="mt-2 text-sm text-gray-500">
          {isExpired
            ? t('paymentLink.resendExpiredDescription')
            : t('paymentLink.resendDescription')}
        </Text>
      </div>

      {/* Customer email info */}
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
        <PiEnvelopeBold className="h-4 w-4 text-gray-500" />
        <Text className="text-sm text-gray-700">
          {invoice.customer?.email || t('paymentLink.noCustomerEmail')}
        </Text>
      </div>

      {/* Warning for 3+ resends */}
      {showWarning && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
          <PiWarningBold className="mt-0.5 h-5 w-5 shrink-0 text-amber-500 dark:text-amber-400" />
          <Text className="text-sm text-amber-700 dark:text-amber-300">
            {t('paymentLink.resendWarning', { count: resendCount })}
          </Text>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={closeModal}>
          {tForms('cancel')}
        </Button>
        <Button
          color="primary"
          className="gap-1.5"
          onClick={handleResend}
          isLoading={resendMutation.isPending}
        >
          <PiArrowClockwiseBold className="h-4 w-4" />
          {t('paymentLink.resendConfirm')}
        </Button>
      </div>
    </div>
  );
}
