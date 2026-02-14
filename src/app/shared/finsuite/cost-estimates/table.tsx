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
  useCostEstimates,
  useDownloadCostEstimatePdf,
  useDeleteCostEstimate,
} from '@/hooks/api/use-cost-estimates';
import {
  CostEstimate,
  getCostEstimatePdfUrl,
} from '@/data/api/helper/fahrschule/cost-estimate-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import SendEmailModal from './send-email-modal';
import CostEstimateExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// ============================================================================
// TYPES
// ============================================================================

interface CostEstimateFilterState extends FilterState {
  status: { type: 'array'; value: string[] };
  type: { type: 'array'; value: string[] };
  created_at: { type: 'date'; value: [Date | null, Date | null] };
}

interface CostEstimateTableProps {
  className?: string;
}

// Initial filter state
const filterState: CostEstimateFilterState = {
  status: { type: 'array', value: [] },
  type: { type: 'array', value: [] },
  created_at: { type: 'date', value: [null, null] },
};

// ============================================================================
// COMPONENT
// ============================================================================

const CostEstimatesTable = ({ className }: CostEstimateTableProps) => {
  const [pageSize, setPageSize] = useState(15);
  const [downloadingEstimateId, setDownloadingEstimateId] = useState<
    string | null
  >(null);
  const [previewingEstimateId, setPreviewingEstimateId] = useState<
    string | null
  >(null);
  const t = useTranslations('costEstimate');
  const tCommon = useTranslations('common');
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const { t: tCommonExport } = useCommonTranslation();

  // Fetch cost estimates
  const { data: estimatesResponse, isLoading: isQueryLoading } =
    useCostEstimates();
  const estimates = useMemo(
    () => estimatesResponse?.data || [],
    [estimatesResponse?.data]
  );

  // PDF download mutation
  const downloadPdf = useDownloadCostEstimatePdf();

  // Delete mutation
  const deleteMutation = useDeleteCostEstimate();

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onPreviewPdf = useCallback(
    async (estimate: CostEstimate) => {
      setPreviewingEstimateId(estimate.id);
      try {
        const pdfUrl = await getCostEstimatePdfUrl(estimate.id);
        // Open PDF in new tab
        window.open(pdfUrl, '_blank');
      } catch (error: any) {
        showError(
          error?.response?.data?.message ||
            error?.message ||
            t('errors.pdfGenerationFailed'),
          { title: t('errors.title') }
        );
      } finally {
        setPreviewingEstimateId(null);
      }
    },
    [t, showError]
  );

  const onDownloadPdf = useCallback(
    (estimateId: string, estimateNumber: string) => {
      setDownloadingEstimateId(estimateId);
      downloadPdf.mutate(
        {
          id: estimateId,
          filename: `Kostenvoranschlag-${estimateNumber}.pdf`,
        },
        {
          onSuccess: () => {
            setDownloadingEstimateId(null);
            toast.success(t('messages.pdfDownloaded'));
          },
          onError: (error: any) => {
            setDownloadingEstimateId(null);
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
    [downloadPdf, t, showError]
  );

  const onSendEmail = useCallback(
    (estimate: CostEstimate) => {
      openModal(<SendEmailModal estimate={estimate} onClose={closeModal} />);
    },
    [openModal, closeModal]
  );

  const onDelete = useCallback(
    (estimate: CostEstimate) => {
      const estimateNumber =
        estimate.estimate_number_formatted || `#${estimate.estimate_number}`;

      openModal(
        <DeleteConfirmationModal
          title={t('deleteConfirm.title')}
          description={t('deleteConfirm.message', { number: estimateNumber })}
          itemName={estimateNumber}
          onConfirm={async () => {
            try {
              await deleteMutation.mutateAsync(estimate.id);
              toast.success(t('messages.deleted'));
              closeModal();
            } catch (error: any) {
              showError(
                error?.response?.data?.message ||
                  error?.message ||
                  t('errors.deleteFailed'),
                { title: t('errors.title') }
              );
            }
          }}
          onClose={closeModal}
          isLoading={deleteMutation.isPending}
        />,
        {
          size: 'md',
          isDismissible: true,
          isOpen: true,
        }
      );
    },
    [openModal, closeModal, deleteMutation, t, showError]
  );

  // ============================================================================
  // FILTER LOGIC
  // ============================================================================

  const applyFilters = useCallback(
    (data: CostEstimate[], filters: FilterState, searchTerm: string) => {
      return data.filter((estimate) => {
        // Filter by status (multi-select)
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          if (!statusFilter.includes(estimate.status)) {
            return false;
          }
        }

        // Filter by type (multi-select)
        const typeFilter = filters.type?.value;
        if (typeFilter && Array.isArray(typeFilter) && typeFilter.length > 0) {
          if (!typeFilter.includes(estimate.type)) {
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

        // Filter by created date range
        if (filters.created_at?.value) {
          const [startDate, endDate] = filters.created_at.value;
          if (startDate || endDate) {
            const createdAt = normalizeDate(new Date(estimate.created_at));

            if (startDate) {
              const start = normalizeDate(toDate(startDate));
              if (createdAt < start) return false;
            }
            if (endDate) {
              const end = normalizeDate(toDate(endDate));
              if (createdAt > end) return false;
            }
          }
        }

        // Filter by search term
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = [
            estimate.estimate_number?.toString(),
            estimate.estimate_number_formatted,
            estimate.recipient_name,
            estimate.recipient_email,
            estimate.student?.first_name,
            estimate.student?.last_name,
            estimate.student?.email,
            estimate.class?.name,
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
  } = useTable(estimates, pageSize, applyFilters, filterState);

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const handleExport = () => {
    openModal(
      <CostEstimateExportModal estimates={tableData} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onPreviewPdf,
        onDownloadPdf,
        onSendEmail,
        onDelete,
        downloadingEstimateId,
        previewingEstimateId,
        t,
        tCommon,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      sortConfig?.key,
      sortConfig?.direction,
      onPreviewPdf,
      onDownloadPdf,
      onSendEmail,
      onDelete,
      downloadingEstimateId,
      previewingEstimateId,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // ============================================================================
  // LOADING STATE
  // ============================================================================

  if (isQueryLoading && estimates.length === 0) {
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
          {tCommonExport('costEstimateExport.button')}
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
          mediumScreen: '1440px',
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

export default CostEstimatesTable;
