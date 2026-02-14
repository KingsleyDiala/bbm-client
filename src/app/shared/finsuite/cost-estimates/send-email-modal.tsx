'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Title, Text } from 'rizzui';
import { useSendCostEstimate } from '@/hooks/api/use-cost-estimates';
import { CostEstimate } from '@/data/api/helper/fahrschule/cost-estimate-data';
import toast from 'react-hot-toast';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { PiEnvelope, PiX } from 'react-icons/pi';

interface SendEmailModalProps {
  estimate: CostEstimate;
  onClose: () => void;
}

export default function SendEmailModal({
  estimate,
  onClose,
}: SendEmailModalProps) {
  const t = useTranslations('costEstimate');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  const [email, setEmail] = useState(
    estimate.recipient_email || estimate.student?.email || ''
  );
  const [message, setMessage] = useState('');

  const sendMutation = useSendCostEstimate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      showError(t('sendEmail.emailLabel') + ' ist erforderlich', {
        title: tCommon('error'),
      });
      return;
    }

    sendMutation.mutate(
      {
        id: estimate.id,
        input: { email, message: message || undefined },
      },
      {
        onSuccess: () => {
          toast.success(t('messages.sent'));
          onClose();
        },
        onError: (error: any) => {
          showError(
            error?.response?.data?.message ||
              error?.message ||
              t('errors.sendFailed'),
            {
              title: tCommon('error'),
            }
          );
        },
      }
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Title as="h3" className="text-lg font-semibold">
            {t('sendEmail.title')}
          </Title>
          <Text className="text-sm text-gray-500">
            {t('sendEmail.subtitle', {
              number:
                estimate.estimate_number_formatted ||
                `#${estimate.estimate_number}`,
            })}
          </Text>
        </div>
        <Button variant="text" size="sm" onClick={onClose} className="p-1">
          <PiX className="h-5 w-5" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Input */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('sendEmail.emailLabel')} *
          </label>
          <Input
            color="primary"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('sendEmail.emailPlaceholder')}
            required
          />
        </div>

        {/* Message Textarea */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            {t('sendEmail.messageLabel')}
          </label>
          <Textarea
            color="primary"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('sendEmail.messagePlaceholder')}
            rows={4}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={sendMutation.isPending}
          >
            {t('sendEmail.cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={sendMutation.isPending}
          >
            <PiEnvelope className="me-1.5 h-4 w-4" />
            {sendMutation.isPending
              ? t('sendEmail.sending')
              : t('sendEmail.send')}
          </Button>
        </div>
      </form>
    </div>
  );
}
