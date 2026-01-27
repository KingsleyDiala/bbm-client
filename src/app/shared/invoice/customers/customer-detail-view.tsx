'use client';

import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import {
  PiEnvelope,
  PiPhone,
  PiMapPin,
  PiUser,
  PiBuildings,
  PiIdentificationCard,
  PiNotepad,
  PiX,
} from 'react-icons/pi';
import { LuPencil } from 'react-icons/lu';
import DeleteIcon from '@/components/icons/delete';
import { useCustomer, useDeleteCustomer } from '@/hooks/api/use-customers';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  CustomerType,
  getCustomerAddress,
} from '@/data/api/helper/standalone/customer-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import CreateCustomerModal from './create-customer-modal';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

// Wrapper component that handles delete mutation with proper loading state
function CustomerDeleteConfirmation({
  customerId,
  customerName,
  businessId,
  onSuccess,
  onClose,
}: {
  customerId: string;
  customerName: string;
  businessId: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const deleteCustomer = useDeleteCustomer();

  const handleConfirm = async () => {
    try {
      const response = await deleteCustomer.mutateAsync({
        customerId,
        businessId,
      });
      onSuccess();
      toast.success(response?.message || t('customer.success.deleted'));
    } catch (err) {
      let errorMessage: string;
      if (err instanceof AxiosError) {
        errorMessage =
          err.response?.data?.message || t('customer.errors.deleteFailed');
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else {
        errorMessage = t('customer.errors.deleteFailed');
      }
      onClose();
      showError(errorMessage, {
        title: t('error'),
      });
    }
  };

  return (
    <DeleteConfirmationModal
      title={t('actions.delete')}
      description={t('confirmations.deleteCustomer')}
      itemName={customerName}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteCustomer.isPending}
    />
  );
}

interface CustomerDetailViewProps {
  customerId: string;
  businessId: string;
}

export default function CustomerDetailView({
  customerId,
  businessId,
}: CustomerDetailViewProps) {
  const t = useTranslations('standalone-invoice');
  const { openModal, closeModal } = useStackedModal();

  const {
    data: customer,
    isLoading,
    error,
  } = useCustomer(customerId, businessId);

  const handleEdit = () => {
    if (customer) {
      openModal(
        <CreateCustomerModal businessId={businessId} customer={customer} />,
        { size: '4xl', className: 'max-w-[820px]' }
      );
    }
  };

  const handleDelete = () => {
    if (customer) {
      openModal(
        <CustomerDeleteConfirmation
          customerId={customerId}
          customerName={customer.name}
          businessId={businessId}
          onSuccess={() => {
            closeModal(); // Close delete confirmation
            closeModal(); // Close detail view
          }}
          onClose={closeModal}
        />,
        { size: 'sm' }
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <Text className="text-gray-500">{t('customer.errors.notFound')}</Text>
      </div>
    );
  }

  const address = getCustomerAddress(customer);

  return (
    <div className="flex flex-col">
      {/* Header with title and close icon */}
      <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h3" className="text-xl font-semibold">
          {t('customer.details')}
        </Title>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Main Info Card */}
        <div>
          <div className="rounded-lg border border-gray-200 bg-gray-0 p-6">
            <div className="mb-6 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  {customer.customer_type === CustomerType.COMPANY ? (
                    <PiBuildings className="h-8 w-8 text-primary" />
                  ) : (
                    <PiUser className="h-8 w-8 text-primary" />
                  )}
                </div>
                <div>
                  <Title as="h3" className="text-xl font-semibold">
                    {customer.name}
                  </Title>
                  {customer.contact_person && (
                    <Text className="text-gray-500">
                      {customer.contact_person}
                    </Text>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="flat"
                  color={
                    customer.customer_type === CustomerType.COMPANY
                      ? 'info'
                      : 'secondary'
                  }
                >
                  {t(`customer.types.${customer.customer_type}`)}
                </Badge>
                <Badge
                  variant="flat"
                  color={customer.status === 'ACTIVE' ? 'success' : 'secondary'}
                >
                  {customer.status === 'ACTIVE'
                    ? t('customer.active')
                    : t('customer.inactive')}
                </Badge>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <Title as="h5" className="text-base font-medium">
                {t('customer.contactInfo')}
              </Title>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem
                  icon={<PiEnvelope className="h-5 w-5" />}
                  label={t('customer.email')}
                  value={customer.email || '-'}
                />
                <InfoItem
                  icon={<PiPhone className="h-5 w-5" />}
                  label={t('customer.phone')}
                  value={customer.phone || '-'}
                />
              </div>
            </div>

            {/* Address */}
            <div className="mt-6 space-y-4">
              <Title as="h5" className="text-base font-medium">
                {t('customer.billingAddress')}
              </Title>
              <InfoItem
                icon={<PiMapPin className="h-5 w-5" />}
                label={t('customer.address')}
                value={address || '-'}
              />
            </div>

            {/* Additional Info */}
            {(customer.vat_number || customer.notes) && (
              <div className="mt-6 space-y-4">
                <Title as="h5" className="text-base font-medium">
                  {t('customer.additionalInfo')}
                </Title>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {customer.vat_number && (
                    <InfoItem
                      icon={<PiIdentificationCard className="h-5 w-5" />}
                      label={t('customer.vatNumber')}
                      value={customer.vat_number}
                    />
                  )}
                </div>
                {customer.notes && (
                  <InfoItem
                    icon={<PiNotepad className="h-5 w-5" />}
                    label={t('customer.notes')}
                    value={customer.notes}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer with action buttons */}
      <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={handleEdit}>
          <LuPencil className="mr-2 h-4 w-4" />
          {t('actions.edit')}
        </Button>
        <Button
          variant="outline"
          color="danger"
          className="text-red-500 hover:border-red-500 hover:bg-red-50"
          onClick={handleDelete}
        >
          <DeleteIcon className="mr-2 h-4 w-4" />
          {t('actions.delete')}
        </Button>
      </div>
    </div>
  );
}

// Helper Components
function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex-shrink-0 text-gray-400">{icon}</span>
      <div>
        <Text className="text-xs text-gray-500">{label}</Text>
        <Text className="font-medium text-gray-900">{value}</Text>
      </div>
    </div>
  );
}
