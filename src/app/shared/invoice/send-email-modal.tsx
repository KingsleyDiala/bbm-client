'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQueryClient } from '@tanstack/react-query';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import { PiPaperPlaneTiltBold, PiEnvelopeBold, PiX } from 'react-icons/pi';
import { QUERY_KEYS } from '@/config/query-config';
import { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';
import { useSendStandaloneInvoice } from '@/hooks/api/use-standalone-invoices';
import { useStackedModal } from '../modal-views/modal-stack';

interface SendEmailModalProps {
  invoice: StandaloneInvoiceWithRelations;
  businessId: string;
  onSuccess?: () => void;
}

export default function SendEmailModal({
  invoice,
  businessId,
  onSuccess,
}: SendEmailModalProps) {
  const t = useTranslations('standalone-invoice');
  const { closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const sendEmailMutation = useSendStandaloneInvoice();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const validateEmail = (emailValue: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailValue.trim()) {
      setEmailError(t('sendEmail.emailRequired'));
      return false;
    }
    if (!emailRegex.test(emailValue)) {
      setEmailError(t('sendEmail.invalidEmail'));
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validateEmail(email)) {
      return;
    }

    sendEmailMutation.mutate(
      {
        invoiceId: invoice.id,
        businessId,
        email: email.trim(),
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.STANDALONE_INVOICE, invoice.id],
          });
          onSuccess?.();
          closeModal();
        },
      }
    );
  };

  return (
    <div className="m-auto w-full">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
            <PiEnvelopeBold className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold">
              {t('sendEmail.customTitle')}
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
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Description */}
      <div className="mb-6">
        <Text className="text-sm text-gray-600">
          {t('sendEmail.customDescription')}
        </Text>
      </div>

      {/* Email Input */}
      <div className="mb-6">
        <Input
          color="primary"
          label={t('sendEmail.emailLabel')}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) validateEmail(e.target.value);
          }}
          placeholder={t('sendEmail.emailPlaceholder')}
          error={emailError}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={sendEmailMutation.isPending}
        >
          {t('cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          isLoading={sendEmailMutation.isPending}
        >
          <PiPaperPlaneTiltBold className="mr-1.5 h-4 w-4" />
          {t('sendEmail.send')}
        </Button>
      </div>
    </div>
  );
}
