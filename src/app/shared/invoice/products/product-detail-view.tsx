'use client';

import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import {
  PiPackage,
  PiTag,
  PiCurrencyEur,
  PiPercent,
  PiNotepad,
  PiBarcode,
  PiX,
} from 'react-icons/pi';
import { LuPencil } from 'react-icons/lu';
import DeleteIcon from '@/components/icons/delete';
import { useProduct, useDeleteProduct } from '@/hooks/api/use-products';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  ProductType,
  ProductStatus,
  formatPrice,
  formatTaxRate,
} from '@/data/api/helper/standalone/product-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import CreateProductModal from './create-product-modal';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';

// Wrapper component that handles delete mutation with proper loading state
function ProductDeleteConfirmation({
  productId,
  productName,
  businessId,
  onSuccess,
  onClose,
}: {
  productId: string;
  productName: string;
  businessId: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const deleteProduct = useDeleteProduct();

  const handleConfirm = async () => {
    try {
      const response = await deleteProduct.mutateAsync({
        productId,
        businessId,
      });
      onSuccess();
      toast.success(response?.message || t('product.success.deleted'));
    } catch (err) {
      let errorMessage: string;
      if (err instanceof AxiosError) {
        errorMessage =
          err.response?.data?.message || t('product.errors.deleteFailed');
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else {
        errorMessage = t('product.errors.deleteFailed');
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
      description={t('confirmations.deleteProduct')}
      itemName={productName}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteProduct.isPending}
    />
  );
}

interface ProductDetailViewProps {
  productId: string;
  businessId: string;
}

export default function ProductDetailView({
  productId,
  businessId,
}: ProductDetailViewProps) {
  const t = useTranslations('standalone-invoice');
  const { openModal, closeModal } = useStackedModal();

  const { data: product, isLoading, error } = useProduct(productId, businessId);

  const handleEdit = () => {
    if (product) {
      openModal(
        <CreateProductModal businessId={businessId} product={product} />,
        { size: '4xl', className: 'max-w-[820px]' }
      );
    }
  };

  const handleDelete = () => {
    if (product) {
      openModal(
        <ProductDeleteConfirmation
          productId={productId}
          productName={product.name}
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

  if (error || !product) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4">
        <Text className="text-gray-500">{t('product.errors.notFound')}</Text>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header with title and close icon */}
      <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
        <Title as="h3" className="text-xl font-semibold">
          {t('product.details')}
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
                  <PiPackage className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <Title as="h3" className="text-xl font-semibold">
                    {product.name}
                  </Title>
                  {product.sku && (
                    <Text className="text-gray-500">SKU: {product.sku}</Text>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="flat"
                  color={
                    product.product_type === ProductType.SERVICE
                      ? 'info'
                      : 'secondary'
                  }
                >
                  {t(`product.types.${product.product_type}`)}
                </Badge>
                <Badge
                  variant="flat"
                  color={
                    product.status === ProductStatus.ACTIVE
                      ? 'success'
                      : 'secondary'
                  }
                >
                  {product.status === ProductStatus.ACTIVE
                    ? t('product.active')
                    : t('product.inactive')}
                </Badge>
              </div>
            </div>

            {/* Pricing Information */}
            <div className="space-y-4">
              <Title as="h5" className="text-base font-medium">
                {t('product.pricingInfo')}
              </Title>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem
                  icon={<PiCurrencyEur className="h-5 w-5" />}
                  label={t('product.unitPrice')}
                  value={formatPrice(product.unit_price)}
                />
                <InfoItem
                  icon={<PiPercent className="h-5 w-5" />}
                  label={t('product.taxRate')}
                  value={formatTaxRate(product.tax_rate)}
                />
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-6 space-y-4">
              <Title as="h5" className="text-base font-medium">
                {t('product.additionalInfo')}
              </Title>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.unit && (
                  <InfoItem
                    icon={<PiTag className="h-5 w-5" />}
                    label={t('product.unit')}
                    value={product.unit}
                  />
                )}
                {product.category && (
                  <InfoItem
                    icon={<PiBarcode className="h-5 w-5" />}
                    label={t('product.category')}
                    value={product.category.name}
                  />
                )}
              </div>
              {product.description && (
                <InfoItem
                  icon={<PiNotepad className="h-5 w-5" />}
                  label={t('product.description')}
                  value={product.description}
                />
              )}
            </div>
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
