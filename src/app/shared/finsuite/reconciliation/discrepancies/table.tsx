'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTranslations, useLocale } from 'next-intl';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import {
  useDiscrepancies,
  useUpdateDiscrepancy,
} from '@/hooks/api/use-reconciliation';
import {
  FinancialDiscrepancy,
  DiscrepancyStatus,
} from '@/types/reconciliation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DiscrepancyDetailDrawer from './detail-drawer';
import DiscrepancyExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';

// Dynamically import the resolve modal for performance
const ResolveDiscrepancyModal = dynamic(() => import('./resolve-modal'), {
  ssr: false,
});

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// ============================================================================
// TYPES
// ============================================================================

interface DiscrepancyFilterState extends FilterState {
  entity_type: { type: 'array'; value: string[] };
  discrepancy_type: { type: 'array'; value: string[] };
  status: { type: 'array'; value: string[] };
  date_range: { type: 'date'; value: [Date | null, Date | null] };
}

interface DiscrepanciesTableProps {
  className?: string;
}

// Initial filter state
const filterState: DiscrepancyFilterState = {
  entity_type: { type: 'array', value: [] },
  discrepancy_type: { type: 'array', value: [] },
  status: { type: 'array', value: [] },
  date_range: { type: 'date', value: [null, null] },
};

// ============================================================================
// COMPONENT
// ============================================================================

const DiscrepanciesTable = ({ className }: DiscrepanciesTableProps) => {
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const { t: tCommonExport } = useCommonTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { openModal, closeModal } = useStackedModal();

  // State for drawer
  const [selectedDiscrepancy, setSelectedDiscrepancy] =
    useState<FinancialDiscrepancy | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Check for discrepancy ID in URL params (from dashboard link)
  const urlDiscrepancyId = searchParams.get('id');

  // Fetch discrepancies
  const { data: discrepanciesResponse, isLoading: isQueryLoading } =
    useDiscrepancies();
  const discrepancies = useMemo(
    () => discrepanciesResponse?.discrepancies || [],
    [discrepanciesResponse?.discrepancies]
  );

  // Update discrepancy mutation
  const updateDiscrepancy = useUpdateDiscrepancy();

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onViewDetails = useCallback((discrepancy: FinancialDiscrepancy) => {
    setSelectedDiscrepancy(discrepancy);
    setDrawerOpen(true);
  }, []);

  const handleResolveSubmit = useCallback(
    async (
      discrepancy: FinancialDiscrepancy,
      status: DiscrepancyStatus,
      notes: string
    ) => {
      await updateDiscrepancy.mutateAsync({
        id: discrepancy.id,
        data: {
          status,
          resolutionNotes: notes,
        },
      });
      closeModal();
    },
    [updateDiscrepancy, closeModal]
  );

  const onResolve = useCallback(
    (discrepancy: FinancialDiscrepancy) => {
      // Close the drawer first and clear URL param
      setDrawerOpen(false);
      setSelectedDiscrepancy(null);
      if (urlDiscrepancyId) {
        router.replace(pathname, { scroll: false });
      }

      // Open the resolve modal after a short delay to allow drawer animation
      setTimeout(() => {
        openModal(
          <ResolveDiscrepancyModal
            discrepancy={discrepancy}
            onClose={closeModal}
            onSubmit={(status: DiscrepancyStatus, notes: string) =>
              handleResolveSubmit(discrepancy, status, notes)
            }
          />,
          {
            size: '2xl',
            scrollBehavior: 'inside',
          }
        );
      }, 150);
    },
    [
      openModal,
      closeModal,
      handleResolveSubmit,
      urlDiscrepancyId,
      router,
      pathname,
    ]
  );

  // ============================================================================
  // FILTER LOGIC
  // ============================================================================

  const applyFilters = useCallback(
    (
      data: FinancialDiscrepancy[],
      filters: FilterState,
      searchTerm: string
    ) => {
      return data.filter((discrepancy) => {
        // Filter by entity type
        const entityTypeFilter = filters.entity_type?.value;
        if (
          entityTypeFilter &&
          Array.isArray(entityTypeFilter) &&
          entityTypeFilter.length > 0
        ) {
          if (!entityTypeFilter.includes(discrepancy.entity_type)) {
            return false;
          }
        }

        // Filter by discrepancy type
        const discrepancyTypeFilter = filters.discrepancy_type?.value;
        if (
          discrepancyTypeFilter &&
          Array.isArray(discrepancyTypeFilter) &&
          discrepancyTypeFilter.length > 0
        ) {
          if (!discrepancyTypeFilter.includes(discrepancy.discrepancy_type)) {
            return false;
          }
        }

        // Filter by status
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          if (!statusFilter.includes(discrepancy.status)) {
            return false;
          }
        }

        // Filter by date range
        if (filters.date_range?.value) {
          const [startDate, endDate] = filters.date_range.value;
          if (startDate || endDate) {
            const detectedDate = new Date(discrepancy.detected_at);
            detectedDate.setHours(0, 0, 0, 0);

            if (startDate) {
              const start = new Date(startDate);
              start.setHours(0, 0, 0, 0);
              if (detectedDate < start) return false;
            }
            if (endDate) {
              const end = new Date(endDate);
              end.setHours(23, 59, 59, 999);
              if (detectedDate > end) return false;
            }
          }
        }

        // Filter by search term
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase();
          const matchesSearch = [
            discrepancy.description,
            discrepancy.entity_id,
            discrepancy.stored_value,
            discrepancy.calculated_value,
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
  } = useTable(discrepancies, pageSize, applyFilters, filterState);

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const handleExport = () => {
    openModal(
      <DiscrepancyExportModal discrepancies={tableData} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onViewDetails,
        onResolve,
        t,
        tCommon,
        locale,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sortConfig?.key, sortConfig?.direction, onViewDetails, onResolve, locale]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // ============================================================================
  // URL PARAM HANDLING
  // ============================================================================

  // Open drawer for discrepancy from URL param
  useEffect(() => {
    if (urlDiscrepancyId && discrepancies.length > 0 && !drawerOpen) {
      const discrepancy = discrepancies.find((d) => d.id === urlDiscrepancyId);
      if (discrepancy) {
        setSelectedDiscrepancy(discrepancy);
        setDrawerOpen(true);
      }
    }
    // Only run when URL param changes or discrepancies load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlDiscrepancyId, discrepancies]);

  // Clear URL param when closing drawer
  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    setSelectedDiscrepancy(null);

    // Remove the id param from URL if present
    if (urlDiscrepancyId) {
      router.replace(pathname, { scroll: false });
    }
  }, [urlDiscrepancyId, router, pathname]);

  // ============================================================================
  // LOADING STATE
  // ============================================================================

  if (isQueryLoading && discrepancies.length === 0) {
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
    <>
      <div className={className}>
        <div className="mb-4 flex justify-end">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
            {tCommonExport('discrepancyExport.button')}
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
              filters={filters as any}
              updateFilter={updateFilter as any}
              handleReset={handleReset}
            />
          }
        />
      </div>

      {/* Detail Drawer */}
      <DiscrepancyDetailDrawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        discrepancy={selectedDiscrepancy}
        onResolve={onResolve}
      />
    </>
  );
};

export default DiscrepanciesTable;
