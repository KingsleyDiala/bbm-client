'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/preufungen/test-list/columns';
import useTestsPlanStore from 'store/fs-manager/test-store';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import toast from 'react-hot-toast';
import { TTestPlan as TTestsPlan } from 'store/fs-manager/test-store';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import axios from 'axios';
import { isArray } from 'lodash';
import { getLocalTimeZone } from '@internationalized/date';
import { DrivingTestPlanStatus } from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import toISODateFormat from '@/utils/to-iso-date-format';
import { useQuery } from 'react-query';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import ExamPlannerContainerView from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/create-edit/components/container';

const FilterElement = dynamic(
  () => import('@/app/shared/preufungen/test-list/filter-element'),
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
      DrivingTestPlanStatus.Cancelled,
      DrivingTestPlanStatus.Completed,
      DrivingTestPlanStatus.Postponed,
      DrivingTestPlanStatus.Scheduled,
    ],
  },
  testCenter: { type: 'array', value: [] },
};

export default function TestsPlansTable() {
  const [pageSize, setPageSize] = useState(10);
  const store = useTestsPlanStore();
  const route = useRouter();

  // Fetch testPlans
  const apiRequest = useQuery('testPlans', testsPlanApi.getAll, {
    onSuccess: (data) => {
      store.setTests(data.data);
    },
    onError: () => {
      toast.error('Fehler beim Abrufen von Daten.');
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: 60 * 1000,
  });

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

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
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
  } = useTable(store.tests, pageSize, applyFilters, filterState);

  const { openModal, closeModal } = useCustomModal();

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
      toast.success('Prüfung gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
      console.error(error);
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
      toast.success('Prüfung erfolgreich archiviert');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (isArray(error.response?.data)) {
          error?.response?.data?.map((err) => {
            toast.error(
              err.msg ||
                err.message ||
                'Fehler beim Wiederherstellen der Prüfung'
            );
          });
        }
        console.log(error);
      } else toast.error('Fehler beim Wiederherstellen der Prüfung');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await testsPlanApi.update(id, {
        archived_at: null,
        status: DrivingTestPlanStatus.Scheduled,
      });
      store.updateTest(response.data);
      toast.success('Prüfung erfolgreich wiederhergestellt');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (isArray(error.response?.data)) {
          error?.response?.data?.map((err) => {
            toast.error(
              err.msg ||
                err.message ||
                'Fehler beim Wiederherstellen der Prüfung'
            );
          });
        }
      } else toast.error('Fehler beim Wiederherstellen der Prüfung');
    }
  }, []);

  const editCallback = (id: string) => {
    route.push(routes.fsManager.pruefungsplaner.update(id));
  };

  const onUpdate = React.useCallback(
    (plan: TTestsPlan) => {
      openModal({
        view: (
          <ExamPlannerContainerView
            testPlan={plan as any}
            onClose={closeModal}
          />
        ),
        className: 'max-w-[1000px] dark:bg-gray-30',
      });
    },
    [store.tests]
  );

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.tests,
        sortConfig,
        onUpdate,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem,
        onRestoreItem,
        editCallback,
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
        isLoading={isLoading || apiRequest.isLoading}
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
        tableFooter={<TableFooter checkedItems={selectedRowKeys}></TableFooter>}
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
