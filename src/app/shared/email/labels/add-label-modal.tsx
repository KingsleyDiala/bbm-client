'use client';

import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { PiX } from 'react-icons/pi';
import { useCreateEmailLabel } from '@/hooks/api/use-email-labels';
import { LabelForm, LabelFormValues } from './label-form';

export interface AddLabelModalProps {
  /** The email account ID to create the label for */
  emailAccountId: string;
  /** Callback when modal is closed */
  onClose: () => void;
  /** Callback when label is created successfully */
  onSuccess?: () => void;
}

/**
 * AddLabelModal - Quick add label form modal
 *
 * Opens from sidebar "+" button for quick label creation.
 * Uses the shared LabelForm component with LabelColorPicker.
 *
 * @example
 * openModal(<AddLabelModal onClose={closeModal} onSuccess={refreshLabels} />, { size: 'sm' });
 */
export function AddLabelModal({ emailAccountId, onClose, onSuccess }: AddLabelModalProps) {
  const t = useTranslations('email');
  const createLabel = useCreateEmailLabel();

  const handleSubmit = async (values: LabelFormValues) => {
    try {
      await createLabel.mutateAsync({
        email_account_id: emailAccountId,
        name: values.name,
        color: values.color,
      });
      onSuccess?.();
      onClose();
    } catch (error) {
      // Error is handled by the hook
      console.error('Error creating label:', error);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          {t('labels.createLabel')}
        </h2>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          title={t('common.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      <LabelForm
        onSubmit={handleSubmit}
        onCancel={onClose}
        isSubmitting={createLabel.isPending}
        submitLabel={t('common.create')}
      />
    </div>
  );
}

export default AddLabelModal;
