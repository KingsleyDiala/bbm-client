'use client';

import { useMemo, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTranslations } from 'next-intl';
import {
  useInvoices,
  useDownloadInvoicePdf,
} from '@/hooks/api/use-invoice-lifecycle';
import { TrainingInvoiceWithRelations } from '@/data/api/helper/fahrschule/invoice-data';
import { useInvoiceViewModal } from '@/components/invoice/invoice-view-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import InvoiceExportModal from './export-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceFilterState extends FilterState {
  status: { type: 'array'; value: string[] };
  invoice_type: { type: 'array'; value: string[] };
  student: { type: 'array'; value: string[] };
  benefactor: { type: 'array'; value: string[] };
  issue_date: { type: 'date'; value: [Date | null, Date | null] };
  due_date: { type: 'date'; value: [Date | null, Date | null] };
  paid_at: { type: 'date'; value: [Date | null, Date | null] };
  amount: { type: 'range'; value: [string, string] };
}

interface InvoiceTableProps {
  className?: string;
}

// Initial filter state (defined outside component to prevent re-creation)
const filterState: InvoiceFilterState = {
  status: { type: 'array', value: [] },
  invoice_type: { type: 'array', value: [] },
  student: { type: 'array', value: [] },
  benefactor: { type: 'array', value: [] },
  issue_date: { type: 'date', value: [null, null] },
  due_date: { type: 'date', value: [null, null] },
  paid_at: { type: 'date', value: [null, null] },
  amount: { type: 'range', value: ['', ''] },
};

// ============================================================================
// COMPONENT
// ============================================================================

const InvoiceTable = ({ className }: InvoiceTableProps) => {
  const [pageSize, setPageSize] = useState(15);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState<
    string | null
  >(null);
  const t = useTranslations('invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const { openModal, closeModal } = useStackedModal();
  const { t: tCommonExport } = useCommonTranslation();
  const { canRead } = useEntityPermissions('invoices');

  // Stacked modal hook for invoice view
  const { openInvoiceView } = useInvoiceViewModal();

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

  const onViewInvoice = useCallback(
    (invoice: TrainingInvoiceWithRelations) => {
      openInvoiceView(invoice);
    },
    [openInvoiceView]
  );

  const onDownloadPdf = useCallback(
    (invoiceId: string, invoiceNumber: string) => {
      setDownloadingInvoiceId(invoiceId);
      downloadPdf.mutate(
        {
          invoiceId,
          filename: `Rechnung-${invoiceNumber}.pdf`,
        },
        {
          onSuccess: () => {
            setDownloadingInvoiceId(null);
          },
          onError: (error: any) => {
            setDownloadingInvoiceId(null);
            showError(
              error?.response?.data?.message ||
                error?.message ||
                t('errors.downloadFailed'),
              { title: t('errors.title') }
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
        // Normalize status - treat VOID and VOIDED as the same
        const normalizeStatus = (status: string): string => {
          return status === 'VOID' ? 'VOIDED' : status;
        };

        // Filter by status (multi-select)
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          const normalizedInvoiceStatus = normalizeStatus(invoice.status);
          if (!statusFilter.includes(normalizedInvoiceStatus)) {
            return false;
          }
        }

        // Filter by invoice type (multi-select)
        const typeFilter = filters.invoice_type?.value;
        if (typeFilter && Array.isArray(typeFilter) && typeFilter.length > 0) {
          if (!typeFilter.includes(invoice.invoice_type)) {
            return false;
          }
        }

        // Filter by student (multi-select)
        const studentFilter = filters.student?.value;
        if (
          studentFilter &&
          Array.isArray(studentFilter) &&
          studentFilter.length > 0
        ) {
          if (
            !invoice.student_id ||
            !studentFilter.includes(invoice.student_id)
          ) {
            return false;
          }
        }

        // Helper to normalize date to midnight for date-only comparison
        const normalizeDate = (date: Date): Date => {
          const normalized = new Date(date);
          normalized.setHours(0, 0, 0, 0);
          return normalized;
        };

        // Helper to convert DateValue to Date
        const toDate = (value: any): Date => {
          if (typeof value === 'object' && 'toDate' in value) {
            return (value as { toDate: (tz: string) => Date }).toDate('UTC');
          }
          return new Date(value);
        };

        // Filter by issue date range
        if (filters.issue_date?.value) {
          const [startDate, endDate] = filters.issue_date.value;
          if (startDate || endDate) {
            const issueDate = normalizeDate(new Date(invoice.issue_date));

            if (startDate) {
              const start = normalizeDate(toDate(startDate));
              if (issueDate < start) return false;
            }
            if (endDate) {
              const end = normalizeDate(toDate(endDate));
              if (issueDate > end) return false;
            }
          }
        }

        // Filter by due date range
        if (filters.due_date?.value) {
          const [startDate, endDate] = filters.due_date.value;
          if (startDate || endDate) {
            const dueDate = normalizeDate(new Date(invoice.due_date));

            if (startDate) {
              const start = normalizeDate(toDate(startDate));
              if (dueDate < start) return false;
            }
            if (endDate) {
              const end = normalizeDate(toDate(endDate));
              if (dueDate > end) return false;
            }
          }
        }

        // Filter by paid date range
        if (filters.paid_at?.value) {
          const [startDate, endDate] = filters.paid_at.value;
          if (startDate || endDate) {
            // If filtering by paid date but invoice has no paid_at, exclude it
            if (!invoice.paid_at) return false;

            const paidDate = normalizeDate(new Date(invoice.paid_at));

            if (startDate) {
              const start = normalizeDate(toDate(startDate));
              if (paidDate < start) return false;
            }
            if (endDate) {
              const end = normalizeDate(toDate(endDate));
              if (paidDate > end) return false;
            }
          }
        }

        // Filter by amount range
        if (filters.amount?.value) {
          const [minAmount, maxAmount] = filters.amount.value;
          const amount = Number(invoice.total_amount) || 0;

          if (minAmount && minAmount !== '' && amount < parseFloat(minAmount))
            return false;
          if (maxAmount && maxAmount !== '' && amount > parseFloat(maxAmount))
            return false;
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
            invoice.benefactor?.name, // Benefactors use 'name' field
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

  const handleExport = () => {
    openModal(
      <InvoiceExportModal invoices={tableData} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onViewInvoice: canRead ? onViewInvoice : undefined,
        onDownloadPdf: canRead ? onDownloadPdf : undefined,
        downloadingInvoiceId,
        t,
        tCommon,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      sortConfig?.key,
      sortConfig?.direction,
      onViewInvoice,
      onDownloadPdf,
      downloadingInvoiceId,
      canRead,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'invoice'
  );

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
      <div className="mb-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={handleExport}>
          <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
          {tCommonExport('invoiceExport.button')}
        </Button>
      </div>
      <ControlledTable
        showSearch
        isLoading={isLoading || isQueryLoading}
        data={tableData}
        scroll={{ x: columnMinWidth }}
        // @ts-expect-error - ControlledTable columns type
        columns={visibleColumns}
        showLoadingText
        variant="classic"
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
          mediumScreen: '1440px', // Show quick filters on screens larger than 1440px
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
    </div>
  );
};

export default InvoiceTable;
