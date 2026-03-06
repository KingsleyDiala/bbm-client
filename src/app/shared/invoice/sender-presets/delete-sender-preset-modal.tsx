'use client';

import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useDeleteSenderPreset } from '@/hooks/api/use-sender-presets';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';

interface DeleteSenderPresetModalProps {
  presetId: string;
  presetName: string;
  onSuccess?: () => void;
}

export default function DeleteSenderPresetModal({
  presetId,
  presetName,
  onSuccess,
}: DeleteSenderPresetModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const deletePreset = useDeleteSenderPreset();

  const handleDelete = async () => {
    try {
      await deletePreset.mutateAsync({ presetId });
      toast.success(t('senderPresets.deleteSuccess'));
      onSuccess?.();
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('senderPresets.error');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('senderPresets.error');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  return (
    <DeleteConfirmationModal
      title={t('senderPresets.deleteConfirmTitle')}
      description={t('senderPresets.deleteConfirm')}
      itemName={presetName}
      onConfirm={handleDelete}
      onClose={closeModal}
      isLoading={deletePreset.isPending}
    />
  );
}
