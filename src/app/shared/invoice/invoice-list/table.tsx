'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useTable, FilterState } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/invoice/invoice-list/columns';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';

import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DeleteInvoiceModal from './delete-invoice-modal';
import StandaloneInvoiceExportModal from './export-modal';
import { PiArrowLineUpBold } from 'react-icons/pi';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

const FilterElement = dynamic(
  () => import('@/app/shared/invoice/invoice-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  total_amount: { type: 'range', value: ['', ''] },
  created_at: { type: 'date', value: [null, null] },
  due_date: { type: 'date', value: [null, null] },
  status: { type: 'string', value: '' },
};

interface InvoiceTableProps {
  data: StandaloneInvoiceWithRelations[];
  businessId: string;
  isLoading?: boolean;
  isError?: boolean;
}

export default function InvoiceTable({
  data = [],
  businessId,
  isLoading: externalLoading = false,
  isError: _isError = false,
}: InvoiceTableProps) {
  const t = useTranslations('standalone-invoice');
  const { openModal, closeModal } = useStackedModal();
  const { canDelete } = useEntityPermissions('invoices');
  const [pageSize, setPageSize] = useState(10);

  // Filter function for invoices
  const applyFilters = useCallback(
    (
      invoices: StandaloneInvoiceWithRelations[],
      filters: FilterState,
      searchTerm: string
    ): StandaloneInvoiceWithRelations[] => {
      return invoices.filter((invoice) => {
        // Filter by search term (customer name, email, invoice number)
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const customerName = invoice.customer?.name?.toLowerCase() || '';
          const customerEmail = invoice.customer?.email?.toLowerCase() || '';
          const invoiceNumber =
            invoice.invoice_number_formatted?.toLowerCase() || '';

          const matchesSearch =
            customerName.includes(searchLower) ||
            customerEmail.includes(searchLower) ||
            invoiceNumber.includes(searchLower);

          if (!matchesSearch) return false;
        }

        // Filter by status
        if (filters.status?.value && filters.status.value !== '') {
          if (invoice.status !== filters.status.value) return false;
        }

        // Filter by amount range
        if (filters.total_amount?.value) {
          const [minStr, maxStr] = filters.total_amount.value;
          const amount = Number(invoice.total_amount);

          if (minStr && minStr !== '') {
            const min = Number(minStr);
            if (amount < min) return false;
          }

          if (maxStr && maxStr !== '') {
            const max = Number(maxStr);
            if (amount > max) return false;
          }
        }

        // Filter by created_at date range
        if (filters.created_at?.value) {
          const [startDate, endDate] = filters.created_at.value;
          if (startDate && endDate) {
            const invoiceDate = new Date(invoice.created_at);
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (invoiceDate < start || invoiceDate > end) return false;
          }
        }

        // Filter by due_date range
        if (filters.due_date?.value) {
          const [startDate, endDate] = filters.due_date.value;
          if (startDate && endDate) {
            const dueDate = new Date(invoice.due_date);
            const start = new Date(startDate);
            const end = new Date(endDate);

            if (dueDate < start || dueDate > end) return false;
          }
        }

        return true;
      });
    },
    []
  );

  const {
    isLoading: tableLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(data, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(
    (id: string) => {
      const invoice = data.find((inv) => inv.id === id);
      if (!invoice) return;

      openModal(
        <DeleteInvoiceModal
          invoiceId={id}
          businessId={businessId}
          invoiceNumber={
            invoice.invoice_number_formatted || `INV-${id.slice(0, 8)}`
          }
          onSuccess={() => {
            handleDelete(id);
          }}
        />,
        { size: 'sm' }
      );
    },
    [data, businessId, openModal, handleDelete]
  );

  // Combine external loading state with table loading state
  const isLoading = externalLoading || tableLoading;

  const handleExport = () => {
    const selectedInvoices = data.filter((inv) =>
      selectedRowKeys.includes(inv.id)
    );
    openModal(
      <StandaloneInvoiceExportModal invoices={selectedInvoices} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        data,
        sortConfig: sortConfig as { key: string; direction: 'asc' | 'desc' },
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onChecked: handleRowSelect,
        handleSelectAll,
        t,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
      t,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'standalone-invoice'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: columnMinWidth }}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        filterOptions={{
          searchTerm,
          onSearchClear: () => {
            handleSearch('');
          },
          onSearchChange: (event) => {
            handleSearch(event.target.value);
          },
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
        }}
        filterElement={
          <FilterElement
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
            t={t}
          />
        }
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          >
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('table.export')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
