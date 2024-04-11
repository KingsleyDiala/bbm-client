'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/kursplanner/course-list/columns';
import useBenefactorStore from 'store/fs-manager/benefactors';
import { updateBenefactor } from '@/data/api/fs-manager/benefactors';
import toast from 'react-hot-toast';

const FilterElement = dynamic(
  () => import('@/app/shared/kursplanner/course-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState = {
  startDate: [null, null],
  endDate: [null, null],
  status: '',
  showArchived: false,
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useBenefactorStore();
  const [courses, setCourses] = useState(store.benefactors || []);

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
  } = useTable(courses, pageSize, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await updateBenefactor({ id, deleted_at: new Date().toISOString() });
      store.removeBenefactor(id);
      handleDelete(id);
      toast.success('Kurs gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen des Kurses');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      await updateBenefactor({ id, archived_at: new Date().toISOString(), status: 'Archiviert' });
      store.removeBenefactor(id);
      toast.success('Kurs erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des Kurses');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await updateBenefactor({ id, archived_at: null, status: 'Demnächst' });
      store.updateBenefactor(response.data);
      toast.success('Kurs erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Kurses');
    }
  } , []);

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.benefactors,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem,
        onRestoreItem,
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
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(columns);

  // Show only active courses when filter is not active
  useEffect(() => {
    // @ts-ignore
    setCourses(store.benefactors.filter((course) => !course.archivedAt) || []);
  }, [store.benefactors]);


  // Show only archived courses when filter is active
  useEffect(() => {
    if (filters.showArchived === 'true') {
      // @ts-ignore
      setCourses(store.benefactors.filter((course) => course.archivedAt));
      setSelectedRowKeys([]);
    } else {
      // @ts-ignore
      setCourses(store.benefactors.filter((course) => !course.archivedAt));
      setSelectedRowKeys([]);
    }
  }, [filters.showArchived]);

  return (
    <>
      <ControlledTable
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
