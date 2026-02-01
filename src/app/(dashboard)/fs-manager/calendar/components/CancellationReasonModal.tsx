'use client';

import React, { useState } from 'react';
import { Button, Text, Title, Textarea } from 'rizzui';
import { PiWarningCircle } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export interface CancellationReasonModalProps {
  title: string;
  description: string;
  onConfirm: (reason: string) => void | Promise<void>;
  onCancel: () => void;
  confirmLabel: string;
  confirmColor?: 'danger' | 'primary' | 'secondary' | 'success' | 'warning';
  isLoading?: boolean;
}

/**
 * Modal component for cancellation that requires a reason
 * The confirm button is disabled until a reason is provided
 */
export function CancellationReasonModal({
  title,
  description,
  onConfirm,
  onCancel,
  confirmLabel,
  confirmColor = 'danger',
  isLoading = false,
}: CancellationReasonModalProps) {
  const { t: tCommon } = useCommonTranslation();
  // Cast to allow dynamic keys that may not be in generated types yet
  const t = tCommon as (key: string) => string;
  const { showError } = useFeedbackModal();
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isReasonValid = reason.trim().length >= 3;

  const handleConfirm = async () => {
    if (!isReasonValid) return;

    setIsSubmitting(true);
    try {
      await onConfirm(reason.trim());
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t('errors.generic');
      showError(errorMessage, { title: t('error') });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="m-auto">
      <div className="mb-7 flex items-center justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <PiWarningCircle className="h-10 w-10" />
        </span>
      </div>

      <Title as="h4" className="mb-3 text-center text-lg font-semibold">
        {title}
      </Title>

      <Text className="mb-6 text-center text-gray-600">{description}</Text>

      <div className="mb-6">
        <Textarea
          color="primary"
          label={t('appointments.cancellationReasonLabel')}
          placeholder={t('appointments.cancellationReasonPlaceholder')}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full"
          textareaClassName="min-h-[100px]"
          disabled={isLoading || isSubmitting}
        />
        {!isReasonValid && reason.length > 0 && (
          <Text className="mt-1 text-sm text-red-500">
            {t('appointments.cancellationReasonMinLength')}
          </Text>
        )}
      </div>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isLoading || isSubmitting}
        >
          {t('dialogs.buttons.cancel')}
        </Button>
        <Button
          color={confirmColor}
          onClick={handleConfirm}
          disabled={!isReasonValid || isLoading || isSubmitting}
          isLoading={isLoading || isSubmitting}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}

export default CancellationReasonModal;
