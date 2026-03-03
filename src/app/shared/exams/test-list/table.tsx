'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/exams/test-list/columns';
import useTestsPlanStore from 'store/fs-manager/test-store';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import toast from 'react-hot-toast';
import { TTestPlan as TTestsPlan } from 'store/fs-manager/test-store';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import axios from 'axios';
import { getLocalTimeZone } from '@internationalized/date';
import { DrivingTestPlanStatus } from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';
import toISODateFormat from '@/utils/to-iso-date-format';
import { useQuery } from '@tanstack/react-query';
import ExamPlannerContainerView from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/create-edit/components/container';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import ExamExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import RestoreConfirmationModal from '@/components/ui/restore-confirmation-modal';

const FilterElement = dynamic(
  () => import('@/app/shared/exams/test-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  type: {
    type: 'array',
    value: [],
  },
  date: { type: 'date', value: [null, null] },
  status: {
    type: 'array',
    value: [
      DrivingTestPlanStatus.Scheduled,
      DrivingTestPlanStatus.Completed,
      DrivingTestPlanStatus.Cancelled,
      DrivingTestPlanStatus.Postponed,
    ],
  },
  testCenter: { type: 'array', value: [] },
};

export default function TestsPlansTable() {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const { canUpdate, canDelete } = useEntityPermissions('exams');
  const [pageSize, setPageSize] = useState(10);
  const store = useTestsPlanStore();
  const tests = useTestsPlanStore((state) => state.tests);
  const [initialSortSet, setInitialSortSet] = useState(false);

  // Fetch testPlans
  const apiRequest = useQuery({
    queryKey: [QUERY_KEYS.TEST_PLANS],
    queryFn: testsPlanApi.getAll,
  });

  // Update store when data is fetched
  React.useEffect(() => {
    if (apiRequest.data) {
      store.setTests((apiRequest.data as any).data);
    }
  }, [apiRequest.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  React.useEffect(() => {
    if (apiRequest.isError) {
      showError(t('toast.errors.loadError'), { title: t('error') });
    }
  }, [apiRequest.isError, t, showError]);

  // Filter function
  const applyFilters = (
    data: TTestsPlan[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by test center
      if (
        filters?.testCenter?.value?.length &&
        filters.testCenter.value.some((value: string) => value !== '')
      ) {
        if (!filters.testCenter.value?.includes(item.test_center?.id))
          return false;
      }

      // Filter by status (case-insensitive comparison)
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        const statusMatches = filters.status.value.some(
          (filterStatus: string) =>
            filterStatus?.toLowerCase() === item.status?.toLowerCase()
        );
        if (!statusMatches) return false;
      }

      // Filter by type
      if (
        filters?.type?.value?.length &&
        filters.type.value.some((value: string) => value !== '')
      ) {
        if (!filters.type.value?.includes(item.type)) return false;
      }

      // Filter by date range
      if (filters?.date?.value?.length === 2 && item.date) {
        const [startDate, endDate] = filters.date.value;
        if (startDate && endDate) {
          const studentDate = new Date(item.date).toLocaleDateString();
          const start = new Date(
            startDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();
          const end = new Date(
            endDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();

          if (studentDate < start || studentDate > end) {
            // Exclude dates before start or after end
            return false;
          }
        }
      }

      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
      }

      return true;
    });
  };

  const {
    isLoading,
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
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(tests, pageSize, applyFilters, filterState);

  // Set initial sort by date (most recent first)
  React.useEffect(() => {
    if (!initialSortSet && tests.length > 0) {
      handleSort('date');
      handleSort('date'); // Call twice to set to 'desc' (most recent first)
      setInitialSortSet(true);
    }
  }, [tests.length, initialSortSet, handleSort]);

  const { openModal, closeModal } = useStackedModal();
  const confirmationModal = useConfirmationModal();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await testsPlanApi.deleteTestPlan(id);
      store.removeTest(id);
      handleDelete(id);
      toast.success(t('toast.success.deleted'));
      closeModal();
    } catch (error) {
      showError(t('toast.errors.deleteFailed'), { title: t('error') });
    }
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      await testsPlanApi.update(id, {
        archived_at: toISODateFormat(new Date().toISOString()),
        status: DrivingTestPlanStatus.Archived,
      });
      if (!filters['status']?.value?.includes(DrivingTestPlanStatus.Archived)) {
        handleDelete(id);
      }
      toast.success(t('toast.success.archived'));
      closeModal();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message || t('toast.errors.archiveFailed'),
          { title: t('error') }
        );
      } else {
        showError(t('toast.errors.archiveFailed'), { title: t('error') });
      }
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await testsPlanApi.update(id, {
        archived_at: null,
        status: DrivingTestPlanStatus.Scheduled,
      });
      store.updateTest(response.data);
      toast.success(t('toast.success.restored'));
      closeModal();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message || t('toast.errors.restoreFailed'),
          { title: t('error') }
        );
      } else {
        showError(t('toast.errors.restoreFailed'), { title: t('error') });
      }
    }
  }, []);

  const handleConfirmArchive = useCallback(async (id: string) => {
    confirmationModal({
      title: t('dialogs.titles.archiveExam'),
      description: t('dialogs.confirmations.archiveExamDescription', { id }),
      onConfirm: async () => await onArchiveItem(id),
      confirmColor: 'warning',
    });
  }, []);

  const handleConfirmDelete = useCallback(async (id: string) => {
    confirmationModal({
      title: t('dialogs.titles.deleteExam'),
      description: t('dialogs.confirmations.deleteExamDescription', { id }),
      onConfirm: async () => await onDeleteItem(id),
      confirmColor: 'danger',
    });
  }, []);

  const handleConfirmRestore = useCallback(
    (id: string) => {
      openModal(
        <RestoreConfirmationModal
          title={t('dialogs.titles.restoreExam')}
          description={t('dialogs.confirmations.restoreExamDescription', {
            id,
          })}
          itemName={`ID: ${id}`}
          onConfirm={async () => await onRestoreItem(id)}
          onClose={closeModal}
        />,
        {
          size: 'md',
        }
      );
    },
    [openModal, closeModal, onRestoreItem, t]
  );

  const onUpdate = React.useCallback(
    (plan: TTestsPlan) => {
      openModal(
        <ExamPlannerContainerView
          testPlan={plan as any}
          onClose={closeModal}
        />,
        {
          className: 'max-w-[1000px]',
        }
      );
    },
    [store.tests]
  );

  const handleExport = () => {
    const selectedExams = store.tests.filter((e) =>
      selectedRowKeys.includes(e.id)
    );
    openModal(
      <ExamExportModal exams={selectedExams} onClose={closeModal} />,
      {
        size: 'xl',
      }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.tests,
        sortConfig,
        onUpdate: canUpdate ? onUpdate : undefined,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        t: t as (key: string, values?: Record<string, string | number>) => string,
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
      onArchiveItem,
      onRestoreItem,
      handleConfirmArchive,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const minColumnWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <ControlledTable
        showSearch={false}
        scroll={{ x: minColumnWidth }}
        variant="modern"
        data={tableData}
        isLoading={isLoading || apiRequest.isPending}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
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
          />
        }
        tableFooter={
          <TableFooter checkedItems={selectedRowKeys}>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('examExport.button')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
