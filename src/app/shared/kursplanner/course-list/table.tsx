'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/kursplanner/course-list/columns';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import toast from 'react-hot-toast';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { getLocalTimeZone } from '@internationalized/date';

const FilterElement = dynamic(
  () => import('@/app/shared/kursplanner/course-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  date: { type: 'date', value: [null, null] },
  endDate: { type: 'date', value: [null, null] },
  status: { type: 'array', value: [] },
  showArchived: { type: 'boolean', value: false },
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useTrainingCourseStore();
  const [courses, setCourses] = useState(store.courses || []);

  // Filter function
  const applyFilters = (
    data: TTrainingCourse[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by archived status
      if (filters.showArchived?.value) {
        if (!item.archived_at) return false;
      } else if (item.archived_at) {
        return false;
      }

      // Filter by branch
      if (
        filters?.branch?.value?.length &&
        filters.branch.value.some((value: string) => value !== '')
      ) {
        if (!filters.branch.value?.includes(item.status)) return false;
      }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by date range
      if (filters?.date?.value?.length === 2) {
        const [startDate, endDate] = filters.date.value;
        if (startDate && endDate) {
          const itemDate = new Date(item.start_date);
          if (
            itemDate < new Date(startDate?.toDate(getLocalTimeZone())) || // Item date is before the start date
            itemDate > new Date(endDate?.toDate(getLocalTimeZone())) // Item date is after the end date
          ) {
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
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(courses, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await courseApi.update({ id, deleted_at: new Date().toISOString() });
      store.removeCourse(id);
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
      const response = await courseApi.update({
        id,
        archived_at: new Date().toISOString(),
        status: 'Archiviert',
      });
      store.updateCourse(response.data);
      toast.success('Kurs erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des Kurses');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await courseApi.update({
        id,
        archived_at: null,
        status: 'Demnächst',
      });
      store.updateCourse(response.data);
      toast.success('Kurs erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Kurses');
    }
  }, []);

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.courses,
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

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // Show only active courses when filter is not active
  useEffect(() => {
    // @ts-ignore
    setCourses(store.courses.filter((course) => !course.archivedAt) || []);
  }, [store.courses]);

  // Show only archived courses when filter is active
  useEffect(() => {
    if (filters.showArchived?.value === 'true') {
      // @ts-ignore
      setCourses(store.courses.filter((course) => course.archivedAt));
      setSelectedRowKeys([]);
    } else {
      // @ts-ignore
      setCourses(store.courses.filter((course) => !course.archivedAt));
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
