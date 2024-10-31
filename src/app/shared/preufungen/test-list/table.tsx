'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/preufungen/test-list/columns';
import useTestsPlanStore from 'store/fs-manager/test-store';
import testsPlanApi from '@/data/api/fs-manager/test-planner-api';
import toast from 'react-hot-toast';
import { TTestPlannerStore as TTestsPlan } from 'store/fs-manager/test-store';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import axios from 'axios';
import { isArray } from 'lodash';

const FilterElement = dynamic(
  () => import('@/app/shared/preufungen/test-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  examType: { type: 'string', value: '' },
  date: { type: 'date', value: [null, null] },
  status: { type: 'string', value: '' },
  showArchived: { type: 'boolean', value: false },
};

export default function TestsPlansTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useTestsPlanStore();
  const route = useRouter();

  const [testPlanList, setTestsPlanList] = useState<TTestsPlan[]>(
    store.tests.filter((test) => test.archived_at !== null) || []
  );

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
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(testPlanList, pageSize, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await testsPlanApi.update({
        id,
        deleted_at: new Date().toISOString(),
      });
      store.removeTest(id);
      handleDelete(id);
      toast.success('Prüfung gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      await testsPlanApi.update({
        id,
        archived_at: new Date().toISOString(),
      });
      setTestsPlanList((prev) => prev.filter((test) => test.id !== id));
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
      const response = await testsPlanApi.update({
        id,
        archived_at: null,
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

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.tests,
        sortConfig,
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

  // Show only active testPlanList when filter is not active
  useEffect(() => {
    // @ts-ignore
    setTestsPlanList(store.tests.filter((test) => !test.archived_at) || []);
  }, [store.tests]);

  // Show only archived testPlanList when filter is active
  useEffect(() => {
    if (filters.showArchived?.value) {
      // @ts-ignore
      setTestsPlanList(store.tests.filter((test) => test.archived_at));
      setSelectedRowKeys([]);
    } else {
      // @ts-ignore
      setTestsPlanList(store.tests.filter((test) => !test.archived_at));
      setSelectedRowKeys([]);
    }
  }, [filters.showArchived]);

  return (
    <>
      <ControlledTable
        mediumScreen="1024px"
        showSearch={false}
        variant="modern"
        data={tableData}
        isLoading={isLoading}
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
            mediumScreen={'1024px'}
          />
        }
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          ></TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
