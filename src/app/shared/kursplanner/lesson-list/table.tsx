'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/kursplanner/lesson-list/columns';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import toast from 'react-hot-toast';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { TLesson, TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { getLocalTimeZone } from '@internationalized/date';
import toISODateFormat from '@/utils/to-iso-date-format';

const FilterElement = dynamic(
  () => import('@/app/shared/kursplanner/lesson-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  date: { type: 'date', value: [null, null] },
  endDate: { type: 'date', value: [null, null] },
  status: { type: 'array', value: [] },
  students: { type: 'array', value: [] },
};
interface LessonTableProps {
  lessons: TLesson[];
  course: TTrainingCourse;
}
export default function LessonTable(props: LessonTableProps) {
  const [pageSize, setPageSize] = useState(10);

  // Filter function
  const applyFilters = (
    data: TLesson[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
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
          const itemDate = new Date(item.start);
          if (
            itemDate < new Date(startDate?.toDate(getLocalTimeZone())) || // Item date is before the start date
            itemDate > new Date(endDate?.toDate(getLocalTimeZone())) // Item date is after the end date
          ) {
            return false;
          }
        }
      }

      // Filter by Students
      if (
        filters?.students?.value?.length &&
        filters.students.value.some((value: string) => value !== '')
      ) {
        if (!item.students.some((x) => filters.students?.value.includes(x.id)))
          return false;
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
  } = useTable(props.lessons, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await courseApi.update(id, {
        deleted_at: toISODateFormat(new Date().toISOString()),
      });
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
      await courseApi.update(id, {
        archived_at: toISODateFormat(new Date().toISOString()),
        status: 'Archiviert',
      });
      toast.success('Kurs erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des Kurses');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      await courseApi.update(id, {
        archived_at: null,
        status: 'Demnächst',
      });
      toast.success('Kurs erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Kurses');
    }
  }, []);

  const columns = React.useMemo(
    () =>
      getColumns({
        data: props.lessons,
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

  const minColumnWidth = !tableData.length
    ? 0
    : visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  return (
    <>
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading}
        showLoadingText={true}
        scroll={{ x: minColumnWidth }}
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
          showSearchOnTheRight: true,
          hasSearched: isFiltered,
          columns,
          checkedColumns,
          setCheckedColumns,
          hideColumToggle: true,
          mediumScreen: '200px',
        }}
        filterElement={
          <FilterElement
            course={props.course}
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
