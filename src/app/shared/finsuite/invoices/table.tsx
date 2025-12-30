'use client';

import { useMemo, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import {
  useInvoices,
  useDownloadInvoicePdf,
} from '@/hooks/api/use-invoice-lifecycle';
import { TrainingInvoiceWithRelations } from '@/data/api/helper/fahrschule/invoice-data';
import InvoiceViewModal from '@/components/invoice/invoice-view-modal';

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceFilterState extends FilterState {
  status: { type: 'array'; value: string[] };
  issue_date: { type: 'date'; value: [Date | null, Date | null] };
  due_date: { type: 'date'; value: [Date | null, Date | null] };
  amount: { type: 'range'; value: [string, string] };
  benefactor: { type: 'array'; value: string[] };
}

interface InvoiceTableProps {
  className?: string;
}

// Initial filter state (defined outside component to prevent re-creation)
const filterState: InvoiceFilterState = {
  status: { type: 'array', value: [] },
  issue_date: { type: 'date', value: [null, null] },
  due_date: { type: 'date', value: [null, null] },
  amount: { type: 'range', value: ['', ''] },
  benefactor: { type: 'array', value: [] },
};

// ============================================================================
// COMPONENT
// ============================================================================

const InvoiceTable = ({ className }: InvoiceTableProps) => {
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('invoice');
  const tCommon = useTranslations('common');

  // Modal state for invoice view
  const [selectedInvoice, setSelectedInvoice] =
    useState<TrainingInvoiceWithRelations | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Fetch invoices
  const { data: invoicesResponse, isLoading: isQueryLoading } = useInvoices();
  const invoices = useMemo(
    () => invoicesResponse?.invoices || [],
    [invoicesResponse?.invoices]
  );

  // PDF download mutation
  const downloadPdf = useDownloadInvoicePdf();

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onViewInvoice = useCallback((invoice: TrainingInvoiceWithRelations) => {
    setSelectedInvoice(invoice);
    setIsViewModalOpen(true);
  }, []);

  const onDownloadPdf = useCallback(
    (invoiceId: string, invoiceNumber: string) => {
      downloadPdf.mutate(
        {
          invoiceId,
          filename: `Rechnung-${invoiceNumber}.pdf`,
        },
        {
          onError: (error: any) => {
            toast.error(
              error?.response?.data?.message ||
                error?.message ||
                t('errors.downloadFailed')
            );
          },
        }
      );
    },
    [downloadPdf, t]
  );

  // ============================================================================
  // FILTER LOGIC
  // ============================================================================

  const applyFilters = useCallback(
    (
      data: TrainingInvoiceWithRelations[],
      filters: FilterState,
      searchTerm: string
    ) => {
      return data.filter((invoice) => {
        // Filter by status (multi-select)
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          if (!statusFilter.includes(invoice.status)) {
            return false;
          }
        }

        // Filter by issue date range
        if (filters.issue_date?.value) {
          const [startDate, endDate] = filters.issue_date.value;
          const issueDate = new Date(invoice.issue_date);

          if (startDate && issueDate < new Date(startDate)) return false;
          if (endDate && issueDate > new Date(endDate)) return false;
        }

        // Filter by due date range
        if (filters.due_date?.value) {
          const [startDate, endDate] = filters.due_date.value;
          const dueDate = new Date(invoice.due_date);

          if (startDate && dueDate < new Date(startDate)) return false;
          if (endDate && dueDate > new Date(endDate)) return false;
        }

        // Filter by amount range
        if (filters.amount?.value) {
          const [minAmount, maxAmount] = filters.amount.value;
          const amount = invoice.total_amount;

          if (minAmount && amount < parseFloat(minAmount)) return false;
          if (maxAmount && amount > parseFloat(maxAmount)) return false;
        }

        // Filter by benefactor
        const benefactorFilter = filters.benefactor?.value;
        if (
          benefactorFilter &&
          Array.isArray(benefactorFilter) &&
          benefactorFilter.length > 0
        ) {
          if (
            !invoice.benefactor_id ||
            !benefactorFilter.includes(invoice.benefactor_id)
          ) {
            return false;
          }
        }

        // Filter by search term
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = [
            invoice.invoice_number?.toString(),
            invoice.invoice_number_formatted,
            invoice.student?.first_name,
            invoice.student?.last_name,
            invoice.student?.email,
            invoice.benefactor?.first_name,
            invoice.benefactor?.last_name,
            invoice.benefactor?.email,
          ].some((value) => value?.toLowerCase().includes(searchLower));

          if (!matchesSearch) return false;
        }

        return true;
      });
    },
    []
  );

  // ============================================================================
  // TABLE HOOK
  // ============================================================================

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    handleSearch,
    isFiltered,
    filters,
    updateFilter,
    handleReset,
    searchTerm,
  } = useTable(invoices, pageSize, applyFilters, filterState);

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onViewInvoice,
        onDownloadPdf,
        t,
        tCommon,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sortConfig?.key, sortConfig?.direction, onViewInvoice, onDownloadPdf]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // ============================================================================
  // LOADING STATE
  // ============================================================================

  if (isQueryLoading && invoices.length === 0) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    300
  );

  return (
    <div className={className}>
      <ControlledTable
        showSearch
        isLoading={isLoading || isQueryLoading}
        data={tableData}
        scroll={{ x: columnMinWidth, y: 600 }}
        // @ts-expect-error - ControlledTable columns type
        columns={visibleColumns}
        showLoadingText
        variant="modern"
        rowKey={(record) => record.id}
        className="w-full text-sm"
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
          enableDrawerFilter: true,
        }}
        filterElement={
          <FilterElement
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
          />
        }
      />

      {/* Invoice View Modal */}
      {selectedInvoice && (
        <InvoiceViewModal
          isOpen={isViewModalOpen}
          onClose={() => {
            setIsViewModalOpen(false);
            setSelectedInvoice(null);
          }}
          invoice={selectedInvoice}
        />
      )}
    </div>
  );
};

export default InvoiceTable;
