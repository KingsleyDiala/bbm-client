'use client';

import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { useDeleteStandaloneInvoice } from '@/hooks/api/use-standalone-invoices';
import { useStackedModal } from '../../modal-views/modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';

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

  const deleteInvoice = useDeleteStandaloneInvoice();

  const handleDelete = async () => {
    try {
      await deleteInvoice.mutateAsync({ invoiceId, businessId });
      onSuccess?.();
      closeModal();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        t('errors.deleteFailed');
      toast.error(errorMessage);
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
