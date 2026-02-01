'use client';

import { useTranslations } from 'next-intl';
import { AxiosError } from 'axios';
import { useDeleteStandaloneInvoice } from '@/hooks/api/use-standalone-invoices';
import { useStackedModal } from '../../modal-views/modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface DeleteInvoiceModalProps {
  invoiceId: string;
  businessId: string;
  invoiceNumber: string;
  onSuccess?: () => void;
}

export default function DeleteInvoiceModal({
  invoiceId,
  businessId,
  invoiceNumber,
  onSuccess,
}: DeleteInvoiceModalProps) {
  const { closeModal } = useStackedModal();
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();

  const deleteInvoice = useDeleteStandaloneInvoice();

  const handleDelete = async () => {
    try {
      await deleteInvoice.mutateAsync({ invoiceId, businessId });
      onSuccess?.();
      closeModal();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || error.message
          : error instanceof Error
            ? error.message
            : t('errors.deleteFailed');
      showError(errorMessage, {
        title: t('error')
      });
    }
  };

  return (
    <DeleteConfirmationModal
      title={t('table.deleteInvoice')}
      description={t('confirmations.deleteInvoice')}
      itemName={invoiceNumber}
      onConfirm={handleDelete}
      onClose={closeModal}
      isLoading={deleteInvoice.isPending}
    />
  );
}
