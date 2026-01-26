'use client';

import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useDeleteBankAccountPreset } from '@/hooks/api/use-bank-account-presets';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useStackedModal } from '../../modal-views/modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';

interface DeleteBankAccountModalProps {
  presetId: string;
  businessId: string;
  presetName: string;
  onSuccess?: () => void;
}

export default function DeleteBankAccountModal({
  presetId,
  businessId,
  presetName,
  onSuccess,
}: DeleteBankAccountModalProps) {
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const t = useTranslations('standalone-invoice');
  const tForms = useTranslations('forms');

  const deletePreset = useDeleteBankAccountPreset();

  const handleDelete = async () => {
    try {
      await deletePreset.mutateAsync({ presetId, businessId });
      toast.success(t('bankAccounts.deleteSuccess'));
      onSuccess?.();
      closeModal();
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('bankAccounts.error');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('bankAccounts.error');
      }

      showError(errorMessage, {
        title: t('error'),
        primaryButtonText: tForms('close'),
      });
    }
  };

  return (
    <DeleteConfirmationModal
      title={t('bankAccounts.deleteAccount')}
      description={t('bankAccounts.deleteConfirm')}
      itemName={presetName}
      onConfirm={handleDelete}
      onClose={closeModal}
      isLoading={deletePreset.isPending}
    />
  );
}
