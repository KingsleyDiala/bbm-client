'use client';

import React, { useCallback, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import ControlledTable from '@/components/controlled-table';
import { useColumn } from '@/hooks/use-column';
import {
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
} from '@/hooks/api/use-customers';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  CustomerWithStats,
  CustomerType,
} from '@/data/api/helper/standalone/customer-data';
import { Badge } from '@/components/ui/badge';
import SelectBox, { SelectOption } from '@/components/ui/select';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { Text } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { HiOutlineEye } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { PiTrashDuotone } from 'react-icons/pi';
import DeleteIcon from '@/components/icons/delete';
import cn from '@/utils/class-names';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CreateCustomerModal from '@/app/shared/invoice/customers/create-customer-modal';
import CustomerDetailView from '@/app/shared/invoice/customers/customer-detail-view';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';

// Dynamic import for filter element
const FilterElement = dynamic(
  () => import('@/app/shared/standalone/customers/filter-element'),
  { ssr: false }
);

// Filter state type
interface CustomerFilters {
  status: string[];
  customer_type: string[];
}

// Wrapper component that handles delete mutation with proper loading state
function CustomerDeleteConfirmation({
  customer,
  businessId,
  onClose,
}: {
  customer: CustomerWithStats;
  businessId: string;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const deleteCustomer = useDeleteCustomer();

  const handleConfirm = async () => {
    try {
      const response = await deleteCustomer.mutateAsync({
        customerId: customer.id,
        businessId,
      });
      onClose();
      toast.success(response?.message || t('customer.success.deleted'));
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('customer.errors.deleteFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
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
      itemName={customer.name}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteCustomer.isPending}
    />
  );
}

// Bulk delete confirmation component with input confirmation
function BulkDeleteConfirmation({
  customerIds,
  customerNames,
  businessId,
  onSuccess,
  onClose,
}: {
  customerIds: string[];
  customerNames: string[];
  businessId: string;
  onSuccess: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const deleteCustomer = useDeleteCustomer();

  const handleConfirm = async () => {
    try {
      // Delete all selected customers (API supports bulk delete)
      const response = await deleteCustomer.mutateAsync({
        customerId: customerIds,
        businessId,
      });
      onSuccess();
      toast.success(
        response?.message ||
          t('customer.success.bulkDeleted', { count: customerIds.length })
      );
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message || t('customer.errors.deleteFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('customer.errors.deleteFailed');
      }
      onClose();
      showError(errorMessage, {
        title: t('error'),
      });
    }
  };

  // Create display text for items being deleted
  const itemsDisplay =
    customerNames.length <= 3
      ? customerNames.join(', ')
      : `${customerNames.slice(0, 3).join(', ')} ${tCommon('andMore', {
          count: customerNames.length - 3,
        })}`;

  return (
    <DeleteConfirmationModal
      title={t('customer.bulkDelete.title', { count: customerIds.length })}
      description={t('customer.bulkDelete.description', {
        count: customerIds.length,
      })}
      itemName={itemsDisplay}
      onConfirm={handleConfirm}
      onClose={onClose}
      isLoading={deleteCustomer.isPending}
    />
  );
}

// Status types
type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';

// Get status dot color class
function getStatusDotColor(status: CustomerStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green';
    case 'INACTIVE':
      return 'bg-orange';
    case 'BLOCKED':
      return 'bg-red';
    default:
      return 'bg-gray-400';
  }
}

// Get status text color class
function getStatusTextColor(status: CustomerStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'text-green-dark';
    case 'INACTIVE':
      return 'text-orange-dark';
    case 'BLOCKED':
      return 'text-red-dark';
    default:
      return 'text-gray-600';
  }
}

// Status select component for quick inline status changes
function StatusSelect({
  customerId,
  currentStatus,
}: {
  customerId: string;
  currentStatus: CustomerStatus;
}) {
  const t = useTranslations('standalone-invoice');
  const { showError } = useFeedbackModal();
  const updateCustomer = useUpdateCustomer();

  const statusOptions: SelectOption[] = [
    { value: 'ACTIVE', name: t('customer.active') },
    { value: 'INACTIVE', name: t('customer.inactive') },
    { value: 'BLOCKED', name: t('customer.blocked') },
  ];

  const currentOption = statusOptions.find(
    (opt) => opt.value === currentStatus
  );

  const handleStatusChange = async (option: SelectOption) => {
    const newStatus = option.value as CustomerStatus;
    if (newStatus === currentStatus) return;

    try {
      const response = await updateCustomer.mutateAsync({
        customerId,
        data: {
          status: newStatus,
        },
      });
      toast.success(response?.message || t('customer.success.statusUpdated'));
    } catch (error) {
      let errorMessage: string;
      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          t('customer.errors.statusUpdateFailed');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = t('customer.errors.statusUpdateFailed');
      }
      showError(errorMessage, {
        title: t('error'),
      });
    }
  };

  // Custom display with colored dot like students table
  const renderStatusDisplay = (value: SelectOption | undefined) => {
    if (!value) return '';
    const status = value.value as CustomerStatus;
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn('h-2 w-2 rounded-full', getStatusDotColor(status))}
        />
        <span className={cn('font-medium', getStatusTextColor(status))}>
          {value.name}
        </span>
      </div>
    );
  };

  // Custom option display with colored dot
  const renderOptionDisplay = (option: SelectOption) => {
    const status = option.value as CustomerStatus;
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn('h-2 w-2 rounded-full', getStatusDotColor(status))}
        />
        <span className={cn('font-medium', getStatusTextColor(status))}>
          {option.name}
        </span>
      </div>
    );
  };

  return (
    <SelectBox
      color="primary"
      options={statusOptions}
      value={currentOption}
      onChange={handleStatusChange}
      size="sm"
      variant="outline"
      disabled={updateCustomer.isPending}
      selectClassName="min-w-[110px] h-8 border-gray-200 hover:border-gray-400"
      dropdownClassName="min-w-[130px]"
      getOptionValue={(option) => option}
      displayValue={renderStatusDisplay}
      getOptionDisplayValue={renderOptionDisplay}
    />
  );
}

// Table footer component for bulk actions
function CustomerTableFooter({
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

interface CustomerTableProps {
  businessId: string;
}

export default function CustomerTable({ businessId }: CustomerTableProps) {
  const t = useTranslations('standalone-invoice');
  const { openModal, closeModal } = useStackedModal();
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  // Filter state - using arrays for multi-select compatibility
  const [filters, setFilters] = useState<CustomerFilters>({
    status: [],
    customer_type: [],
  });

  const updateFilter = useCallback(
    (key: keyof CustomerFilters, value: string[]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setCurrentPage(1); // Reset to first page when filter changes
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters({ status: [], customer_type: [] });
    setCurrentPage(1);
  }, []);

  const isFiltered = !!(filters.status.length || filters.customer_type.length);

  // Convert filter arrays to API parameters (comma-separated for multi-select)
  const apiFilters = useMemo(() => {
    // For status - join as comma-separated string if multiple selected
    let status: string | undefined;
    if (filters.status.length > 0) {
      status = filters.status.join(',');
    }

    // For customer_type - join as comma-separated string if multiple selected
    let customerType: string | undefined;
    if (filters.customer_type.length > 0) {
      customerType = filters.customer_type.join(',');
    }

    return { status, customer_type: customerType };
  }, [filters]);

  const { data, isLoading } = useCustomers({
    business_id: businessId,
    page: currentPage,
    limit: pageSize,
    search: search || undefined,
    customer_type: apiFilters.customer_type,
    status: apiFilters.status,
  });

  const customers = data?.customers || [];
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
        const allIds = customers.map((c) => c.id);
        setSelectedRowKeys(allIds);
      } else {
        setSelectedRowKeys([]);
      }
    },
    [customers]
  );

  // Handler for bulk delete
  const handleBulkDelete = useCallback(() => {
    const selectedCustomers = customers.filter((c) =>
      selectedRowKeys.includes(c.id)
    );
    const customerNames = selectedCustomers.map((c) => c.name);

    openModal(
      <BulkDeleteConfirmation
        customerIds={selectedRowKeys}
        customerNames={customerNames}
        businessId={businessId}
        onSuccess={() => {
          setSelectedRowKeys([]);
          closeModal();
        }}
        onClose={closeModal}
      />,
      { size: 'sm' }
    );
  }, [customers, selectedRowKeys, businessId, openModal, closeModal]);

  const handleDeleteClick = useCallback(
    (customer: CustomerWithStats) => {
      openModal(
        <CustomerDeleteConfirmation
          customer={customer}
          businessId={businessId}
          onClose={closeModal}
        />,
        { size: 'sm' }
      );
    },
    [openModal, closeModal, businessId]
  );

  const handleEdit = useCallback(
    (customer: CustomerWithStats) => {
      openModal(
        <CreateCustomerModal businessId={businessId} customer={customer} />,
        { size: '4xl', className: 'max-w-[820px]' }
      );
    },
    [businessId, openModal]
  );

  const handleView = useCallback(
    (customerId: string) => {
      openModal(
        <CustomerDetailView customerId={customerId} businessId={businessId} />,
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
                customers.length > 0 &&
                selectedRowKeys.length === customers.length
              }
              onChange={(checked) => handleSelectAll(checked)}
              className="cursor-pointer"
              aria-label="Select all customers"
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
              aria-label="Select customer"
            />
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('customer.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 250,
        render: (name: string, row: CustomerWithStats) => (
          <div className="flex flex-col">
            <Text className="font-medium text-gray-900">{name}</Text>
            {row.contact_person && (
              <Text className="text-xs text-gray-500">
                {row.contact_person}
              </Text>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('customer.type')} />,
        dataIndex: 'customer_type',
        key: 'customer_type',
        width: 120,
        render: (type: CustomerType) => (
          <Badge
            variant="flat"
            color={type === CustomerType.COMPANY ? 'info' : 'secondary'}
          >
            {t(`customer.types.${type}`)}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title={t('customer.email')} />,
        dataIndex: 'email',
        key: 'email',
        width: 200,
        render: (email: string) => (
          <Text className="text-gray-700">{email || '-'}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('customer.phone')} />,
        dataIndex: 'phone',
        key: 'phone',
        width: 150,
        render: (phone: string | null) => (
          <Text className="text-gray-700">{phone || '-'}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 130,
        render: (status: CustomerStatus, row: CustomerWithStats) => (
          <StatusSelect customerId={row.id} currentStatus={status} />
        ),
      },
      {
        title: <HeaderCell title="" className="opacity-0" />,
        dataIndex: 'id',
        key: 'actions',
        width: 120,
        render: (id: string, row: CustomerWithStats) => (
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
      customers,
      handleSelectAll,
      handleRowSelect,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns as any
  );

  return (
    <ControlledTable
      variant="modern"
      data={customers}
      isLoading={isLoading}
      showLoadingText={true}
      columns={visibleColumns}
      filterElement={
        <FilterElement
          isFiltered={isFiltered}
          filters={filters}
          updateFilter={updateFilter}
          handleReset={handleResetFilters}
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
        <CustomerTableFooter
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
