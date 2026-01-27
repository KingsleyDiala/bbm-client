'use client';

import React, { useCallback, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import ControlledTable from '@/components/controlled-table';
import { useColumn } from '@/hooks/use-column';
import {
  useProducts,
  useDeleteProduct,
  useUpdateProduct,
  useProductCategories,
} from '@/hooks/api/use-products';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  ProductWithStats,
  ProductType,
  ProductStatus,
  formatPrice,
  formatTaxRate,
} from '@/data/api/helper/standalone/product-data';
import { Badge } from '@/components/ui/badge';
import SelectBox, { SelectOption } from '@/components/ui/select';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { Text } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { HiOutlineEye, HiOutlineSelector } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { PiTrashDuotone, PiSpinnerGap } from 'react-icons/pi';
import DeleteIcon from '@/components/icons/delete';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateProductModal from '@/app/shared/invoice/products/create-product-modal';
import ProductDetailView from '@/app/shared/invoice/products/product-detail-view';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';

// Dynamic import for filter element
const FilterElement = dynamic(
  () => import('@/app/shared/standalone/products/filter-element'),
  { ssr: false }
);

// Filter state type
interface ProductFilters {
  status: string[];
  product_type: string[];
  category_id: string[];
}

// Wrapper component that handles delete mutation with proper loading state
function ProductDeleteConfirmation({
  product,
  businessId,
  onClose,
}: {
  product: ProductWithStats;
  businessId: string;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const deleteProduct = useDeleteProduct();

  const handleConfirm = async () => {
    try {
      const response = await deleteProduct.mutateAsync({
        productId: product.id,
        businessId,
      });
      onClose();
      toast.success(response?.message || t('product.success.deleted'));
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('product.errors.deleteFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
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
      itemName={product.name}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteProduct.isPending}
    />
  );
}

// Bulk delete confirmation component with input confirmation
function BulkDeleteConfirmation({
  productIds,
  productNames,
  businessId,
  onSuccess,
  onClose,
}: {
  productIds: string[];
  productNames: string[];
  businessId: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const deleteProduct = useDeleteProduct();

  const handleConfirm = async () => {
    try {
      // Delete all selected products (API supports bulk delete)
      const response = await deleteProduct.mutateAsync({
        productId: productIds,
        businessId,
      });
      onSuccess();
      toast.success(
        response?.message ||
          t('product.success.bulkDeleted', { count: productIds.length })
      );
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('product.errors.deleteFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('product.errors.deleteFailed');
      }
      onClose();
      showError(errorMessage, {
        title: t('error'),
      });
    }
  };

  // Create display text for items being deleted
  const itemsDisplay =
    productNames.length <= 3
      ? productNames.join(', ')
      : `${productNames.slice(0, 3).join(', ')} ${tCommon('andMore', {
          count: productNames.length - 3,
        })}`;

  return (
    <DeleteConfirmationModal
      title={t('product.bulkDelete.title', { count: productIds.length })}
      description={t('product.bulkDelete.description', {
        count: productIds.length,
      })}
      itemName={itemsDisplay}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteProduct.isPending}
    />
  );
}

// Get status dot color class
function getStatusDotColor(status: ProductStatus) {
  switch (status) {
    case ProductStatus.ACTIVE:
      return 'bg-green';
    case ProductStatus.INACTIVE:
      return 'bg-orange';
    case ProductStatus.ARCHIVED:
      return 'bg-gray-400';
    default:
      return 'bg-gray-400';
  }
}

// Get status text color class
function getStatusTextColor(status: ProductStatus) {
  switch (status) {
    case ProductStatus.ACTIVE:
      return 'text-green-dark';
    case ProductStatus.INACTIVE:
      return 'text-orange-dark';
    case ProductStatus.ARCHIVED:
      return 'text-gray-600';
    default:
      return 'text-gray-600';
  }
}

// Status select component for quick inline status changes
function StatusSelect({
  productId,
  status,
  businessId,
}: {
  productId: string;
  status: ProductStatus;
  businessId: string;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const updateProduct = useUpdateProduct();

  const statusOptions: SelectOption[] = [
    { value: ProductStatus.ACTIVE, name: t('product.status.ACTIVE') },
    { value: ProductStatus.INACTIVE, name: t('product.status.INACTIVE') },
    { value: ProductStatus.ARCHIVED, name: t('product.status.ARCHIVED') },
  ];

  const currentOption = statusOptions.find((opt) => opt.value === status);

  const handleStatusChange = async (option: SelectOption) => {
    const newStatus = option.value as ProductStatus;
    if (newStatus === status) return;

    try {
      const response = await updateProduct.mutateAsync({
        productId,
        data: {
          business_id: businessId,
          status: newStatus,
        },
      });
      toast.success(response?.message || t('product.success.statusUpdated'));
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          t('product.errors.statusUpdateFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('product.errors.statusUpdateFailed');
      }
      showError(errorMessage, {
        title: t('error'),
      });
    }
  };

  // Custom display with colored dot like customers table
  const renderStatusDisplay = (value: SelectOption | undefined) => {
    if (!value) return '';
    const statusValue = value.value as ProductStatus;
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn('h-2 w-2 rounded-full', getStatusDotColor(statusValue))}
        />
        <span className={cn('font-medium', getStatusTextColor(statusValue))}>
          {value.name}
        </span>
      </div>
    );
  };

  // Custom option display with colored dot
  const renderOptionDisplay = (option: SelectOption) => {
    const statusValue = option.value as ProductStatus;
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn('h-2 w-2 rounded-full', getStatusDotColor(statusValue))}
        />
        <span className={cn('font-medium', getStatusTextColor(statusValue))}>
          {option.name}
        </span>
      </div>
    );
  };

  const isLoading = updateProduct.isPending;

  return (
    <SelectBox
      color="primary"
      options={statusOptions}
      value={currentOption}
      onChange={handleStatusChange}
      size="sm"
      variant="outline"
      disabled={isLoading}
      selectClassName={cn(
        'min-w-[110px] h-8 border-gray-200 hover:border-gray-400',
        isLoading && 'opacity-70'
      )}
      dropdownClassName="min-w-[130px]"
      getOptionValue={(option) => option}
      displayValue={renderStatusDisplay}
      getOptionDisplayValue={renderOptionDisplay}
      suffix={
        isLoading ? (
          <PiSpinnerGap className="h-4 w-4 animate-spin text-gray-500" />
        ) : (
          <HiOutlineSelector className="h-5 w-5 text-gray-600" />
        )
      }
    />
  );
}

// Table footer component for bulk actions
function ProductTableFooter({
  selectedRowKeys,
  onBulkDelete,
}: {
  selectedRowKeys: string[];
  onBulkDelete: () => void;
}) {
  const tCommon = useTranslations('common');

  if (selectedRowKeys.length === 0) {
    return null;
  }

  return (
    <div className="sticky bottom-0 left-0 z-10 mt-2.5 flex w-full items-center justify-between rounded-md border border-gray-300 bg-gray-0 px-5 py-3.5 text-gray-900 shadow-sm">
      <div className="flex items-center gap-3">
        <Text as="strong">{selectedRowKeys.length}</Text>
        <Text>{tCommon('table.selected')}</Text>
      </div>
      <Button
        size="sm"
        color="danger"
        variant="outline"
        className="gap-2"
        onClick={onBulkDelete}
      >
        <PiTrashDuotone className="h-4 w-4" />
        {tCommon('delete')}
      </Button>
    </div>
  );
}

interface ProductTableProps {
  businessId: string;
}

export default function ProductTable({ businessId }: ProductTableProps) {
  const t = useTranslations('standalone-invoice');
  const { openModal, closeModal } = useStackedModal();
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  // Fetch categories for filter
  const { data: categoriesData } = useProductCategories(businessId);
  const categories = categoriesData?.categories || [];

  // Filter state - using arrays for multi-select compatibility
  const [filters, setFilters] = useState<ProductFilters>({
    status: [],
    product_type: [],
    category_id: [],
  });

  const updateFilter = useCallback(
    (key: keyof ProductFilters, value: string[]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setCurrentPage(1); // Reset to first page when filter changes
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters({ status: [], product_type: [], category_id: [] });
    setCurrentPage(1);
  }, []);

  const isFiltered = !!(
    filters.status.length ||
    filters.product_type.length ||
    filters.category_id.length
  );

  // Convert filter arrays to API parameters
  const apiFilters = useMemo(() => {
    // For status, if only one is selected, use it; otherwise undefined (show all)
    let status: ProductStatus | undefined;
    if (filters.status.length === 1) {
      status = filters.status[0] as ProductStatus;
    }

    // For product_type, if only one is selected, use it
    let productType: ProductType | undefined;
    if (filters.product_type.length === 1) {
      productType = filters.product_type[0] as ProductType;
    }

    // For category_id, if only one is selected, use it
    let categoryId: string | undefined;
    if (filters.category_id.length === 1) {
      categoryId = filters.category_id[0];
    }

    return { status, product_type: productType, category_id: categoryId };
  }, [filters]);

  const { data, isLoading } = useProducts({
    business_id: businessId,
    page: currentPage,
    limit: pageSize,
    search: search || undefined,
    product_type: apiFilters.product_type,
    status: apiFilters.status,
    category_id: apiFilters.category_id,
  });

  const products = data?.products || [];
  const total = data?.total || 0;

  // Selection handlers
  const handleRowSelect = useCallback((id: string, checked: boolean) => {
    setSelectedRowKeys((prev) =>
      checked ? [...prev, id] : prev.filter((key) => key !== id)
    );
  }, []);

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        const allIds = products.map((p) => p.id);
        setSelectedRowKeys(allIds);
      } else {
        setSelectedRowKeys([]);
      }
    },
    [products]
  );

  // Handler for bulk delete
  const handleBulkDelete = useCallback(() => {
    const selectedProducts = products.filter((p) =>
      selectedRowKeys.includes(p.id)
    );
    const productNames = selectedProducts.map((p) => p.name);

    openModal(
      <BulkDeleteConfirmation
        productIds={selectedRowKeys}
        productNames={productNames}
        businessId={businessId}
        onSuccess={() => {
          setSelectedRowKeys([]);
          closeModal();
        }}
        onClose={closeModal}
      />,
      { size: 'sm' }
    );
  }, [products, selectedRowKeys, businessId, openModal, closeModal]);

  const handleDeleteClick = useCallback(
    (product: ProductWithStats) => {
      openModal(
        <ProductDeleteConfirmation
          product={product}
          businessId={businessId}
          onClose={closeModal}
        />,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, businessId]
  );

  const handleEdit = useCallback(
    (product: ProductWithStats) => {
      openModal(
        <CreateProductModal businessId={businessId} product={product} />,
        { size: '4xl', className: 'max-w-[820px]' }
      );
    },
    [businessId, openModal]
  );

  const handleView = useCallback(
    (productId: string) => {
      openModal(
        <ProductDetailView productId={productId} businessId={businessId} />,
        { size: '4xl', className: 'max-w-[900px]' }
      );
    },
    [businessId, openModal]
  );

  const columns = React.useMemo(
    () => [
      {
        title: (
          <div className="ps-4">
            <CheckboxComponent
              checked={
                products.length > 0 &&
                selectedRowKeys.length === products.length
              }
              onChange={(checked) => handleSelectAll(checked)}
              className="cursor-pointer"
              aria-label="Select all products"
            />
          </div>
        ),
        dataIndex: 'id',
        key: 'checkbox',
        width: 60,
        render: (id: string) => (
          <div className="ps-4">
            <CheckboxComponent
              checked={selectedRowKeys.includes(id)}
              onChange={(checked) => handleRowSelect(id, checked)}
              className="cursor-pointer"
              aria-label="Select product"
            />
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('product.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 280,
        render: (name: string, row: ProductWithStats) => (
          <div className="flex flex-col gap-0.5">
            <Text className="font-medium text-gray-900">{name}</Text>
            {row.description && (
              <Text className="line-clamp-1 text-[13px] text-gray-500">
                {row.description}
              </Text>
            )}
            {row.sku && (
              <Text className="text-xs text-gray-400">SKU: {row.sku}</Text>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('product.type')} />,
        dataIndex: 'product_type',
        key: 'product_type',
        width: 120,
        render: (type: ProductType) => (
          <Badge
            variant="flat"
            color={type === ProductType.SERVICE ? 'info' : 'secondary'}
          >
            {t(`product.types.${type}`)}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title={t('category.title')} />,
        dataIndex: 'category',
        key: 'category',
        width: 150,
        render: (_: unknown, row: ProductWithStats) => (
          <Text className="text-gray-700">
            {row.category?.name || '-'}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('product.unitPrice')} />,
        dataIndex: 'unit_price',
        key: 'unit_price',
        width: 120,
        render: (price: number) => (
          <Text className="font-medium text-gray-900">
            {formatPrice(price)}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('product.taxRate')} />,
        dataIndex: 'tax_rate',
        key: 'tax_rate',
        width: 100,
        render: (rate: number) => (
          <Text className="text-gray-700">{formatTaxRate(rate)}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 130,
        render: (status: ProductStatus, row: ProductWithStats) => (
          <StatusSelect
            productId={row.id}
            status={status}
            businessId={businessId}
          />
        ),
      },
      {
        title: <HeaderCell title="" className="opacity-0" />,
        dataIndex: 'id',
        key: 'actions',
        width: 120,
        render: (id: string, row: ProductWithStats) => (
          <div className="flex items-center justify-end gap-2">
            <Tooltip content={() => t('actions.view')} placement="top">
              <ActionIcon
                size="sm"
                variant="outline"
                className="hover:!border-primary hover:text-primary"
                onClick={() => handleView(id)}
              >
                <HiOutlineEye className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
            <Tooltip content={() => t('actions.edit')} placement="top">
              <ActionIcon
                size="sm"
                variant="outline"
                className="hover:!border-primary hover:text-primary"
                onClick={() => handleEdit(row)}
              >
                <LuPencil className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
            <Tooltip content={() => t('actions.delete')} placement="top">
              <ActionIcon
                size="sm"
                variant="outline"
                className="hover:!border-red-500 hover:text-red-500"
                onClick={() => handleDeleteClick(row)}
              >
                <DeleteIcon className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [
      t,
      handleView,
      handleDeleteClick,
      handleEdit,
      selectedRowKeys,
      products,
      handleSelectAll,
      handleRowSelect,
      businessId,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns as any
  );

  return (
    <ControlledTable
      variant="modern"
      data={products}
      isLoading={isLoading}
      showLoadingText={true}
      columns={visibleColumns}
      filterElement={
        <FilterElement
          isFiltered={isFiltered}
          filters={filters}
          updateFilter={updateFilter}
          handleReset={handleResetFilters}
          categories={categories}
        />
      }
      paginatorOptions={{
        pageSize,
        setPageSize,
        total,
        current: currentPage,
        onChange: (page: number) => setCurrentPage(page),
      }}
      filterOptions={{
        searchTerm: search,
        onSearchClear: () => {
          setSearch('');
          setCurrentPage(1);
        },
        onSearchChange: (event) => {
          setSearch(event.target.value);
          setCurrentPage(1);
        },
        hasSearched: !!search || isFiltered,
        columns,
        checkedColumns,
        setCheckedColumns,
      }}
      tableFooter={
        <ProductTableFooter
          selectedRowKeys={selectedRowKeys}
          onBulkDelete={handleBulkDelete}
        />
      }
      className={cn(
        'overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm',
        '[&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60',
        '[&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center',
        '[&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0',
        '[&_thead.rc-table-thead]:border-t-0'
      )}
    />
  );
}
