'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
// import { Button } from '@/components/ui/button';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/student/student-list/columns';
import useStudentStore from 'store/fs-manager/students';
import type { TStudent } from 'store/fs-manager/types';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';
import { DateValue, getLocalTimeZone } from '@internationalized/date';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

// Dynamic imports
const FilterElement = dynamic(
  () => import('@/app/shared/student/student-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

export default function StudentsTable() {
  // Initialize the get values from store
  const store = useStudentStore();
  const students = store.students;
  const loading = store.isStudentLoading;
  const error = store.studentError;

  if (loading) {
    return (
      <div className="flex h-[80%] w-full items-center justify-center gap-5">
        <LoadingSpinner />
        <p>Lädt...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[80%] w-full items-center justify-center gap-5">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Error fetching students."
        />
        ;
      </div>
    );
  }

  return <>{students && <StudentsList students={students} />}</>;
}

type DateRange = [Date | null, Date | null];
type NumberRange = [number | null | string, number | null | string];

interface IFilterCriteriaBase<T> {
  type: T;
  value: T extends 'range'
    ? NumberRange
    : T extends 'date'
    ? DateRange
    : T extends 'array'
    ? DateValue[]
    : T extends 'string'
    ? string
    : T extends 'boolean'
    ? boolean
    : never;
}

type IFilterCriteria =
  | IFilterCriteriaBase<'range'>
  | IFilterCriteriaBase<'date'>
  | IFilterCriteriaBase<'array'>
  | IFilterCriteriaBase<'string'>
  | IFilterCriteriaBase<'boolean'>;
export interface IFilterState {
  [key: string]: IFilterCriteria;
}

const filterState: IFilterState = {
  balance: { type: 'range', value: ['', ''] },
  registration_date: { type: 'date', value: [null, null] },
  status: { type: 'array', value: [] },
  isArchived: { type: 'boolean', value: false },
  branch: { type: 'array', value: [] },
  class: { type: 'array', value: [] },
  benefactor: { type: 'array', value: [] },
  instructor: { type: 'array', value: [] },
  priceList: { type: 'array', value: [] },
  course: { type: 'array', value: [] },
};

interface IStudentList {
  students: TStudent[];
}

const StudentsList: React.FC<IStudentList> = ({ students }) => {
  const store = useStudentStore();

  const [pageSize, setPageSize] = useState<number>(25);
  const [showArchive, setShowArchive] = useState<boolean>(true);
  const [isArchived, setIsArchived] = useState<string>('Ausblenden');

  const [state, copyToClipboard] = useCopyToClipboard();

  // Filter function
  const applyFilters = (
    data: TStudent[],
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
        if (!filters.branch.value?.includes(item.branch?.id)) return false;
      }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by class
      if (
        filters?.class?.value?.length &&
        filters.class.value.some((value: string) => value !== '')
      ) {
        if (
          !item.classes?.filter((x) => filters.class?.value?.includes(x.id))
            ?.length
        )
          return false;
      }

      // Filter by benefactor
      if (
        filters?.benefactor?.value?.length &&
        filters.benefactor.value.some((value: string) => value !== '')
      ) {
        if (
          !item.benefactors?.filter(
            (x) => filters.benefactor?.value?.includes(x.id)
          )?.length
        )
          return false;
      }

      // Filter by instructor
      if (
        filters?.instructor?.value?.length &&
        filters.instructor.value.some((value: string) => value !== '')
      ) {
        if (
          !item.driving_instructors?.filter(
            (x) => filters.instructor?.value?.includes(x.id)
          )?.length
        )
          return false;
      }

      // Filter by price list
      if (
        filters?.priceList?.value?.length &&
        filters.priceList.value.some((value: string) => value !== '')
      ) {
        if (!filters.priceList.value?.includes(item.price_list_id.toString()))
          return false;
      }

      // Filter by course
      if (
        filters?.course?.value?.length &&
        filters.course.value.some((value: string) => value !== '')
      ) {
        if (
          !item.courses?.filter((x) => filters.course?.value?.includes(x.id))
            ?.length
        )
          return false;
      }

      // Filter by date range
      if (
        filters?.registration_date?.value?.length === 2 &&
        item.registration_date
      ) {
        const [startDate, endDate] = filters.registration_date.value;
        if (startDate && endDate) {
          const studentDate = new Date(
            item.registration_date
          ).toLocaleDateString();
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

      // Filter by balance, including negative numbers and ranges spanning negative to positive
      if (filters.balance?.value.length === 2 && item.balance) {
        const [start, end] = filters.balance.value;
        if (start && end) {
          // Ensure both start and end are defined
          if (
            Number.parseFloat(item.balance.toString()) <
              Number.parseFloat(start.toString()) ||
            Number.parseFloat(item.balance.toString()) >
              Number.parseFloat(end.toString())
          ) {
            return false; // Exclude items outside the specified range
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
  } = useTable(students, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Hides archived students
  const onBlendOutArchive = useCallback(() => {
    localStorage.setItem(
      'student-table-filter',
      JSON.stringify({ isArchived: 'Ausblenden' })
    );
    setIsArchived('Ausblenden');
    setShowArchive(false);
  }, []);

  // Shows archived students
  const onBlendInArchive = useCallback(() => {
    localStorage.setItem(
      'student-table-filter',
      JSON.stringify({ isArchived: 'Einblenden' })
    );
    setIsArchived('Einblenden');
    setShowArchive(true);
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      const response = await studentApi.update({
        id,
        archived_at: new Date().toISOString() as unknown as Date,
        status: 'Archiviert',
      });
      store.updateStudent(response.data);
      // Filter out the archived student from the list
      tableData.filter((student) => student.id !== id);
      toast.success('Schüler erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des Schülers');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await studentApi.update({
        id,
        archived_at: null as unknown as Date,
        status: 'Aktiv',
      });
      store.updateStudent(response.data);
      // Remove the student from the list
      tableData.filter((student) => student.id !== id);
      toast.success('Schüler erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Schülers');
    }
  }, []);

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await studentApi.update({
        id,
        deleted_at: new Date().toISOString() as unknown as Date,
      });
      store.removeStudent(id);
      handleDelete(id);
      toast.success('Schüler gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen des Schülers');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    if (!state.error && state.value) {
      console.log(state);
    } else {
      toast.error('ID kann nicht kopiert werden');
    }
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        students,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem,
        onRestoreItem,
        onCopy: handleCopyToClipboard,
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

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'students-table-data'
  );

  return (
    <>
      <ControlledTable
        scroll={{ x: 1400 }}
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
            showArchive={showArchive}
            onBlendInArchive={onBlendInArchive}
            onBlendOutArchive={onBlendOutArchive}
            isArchived={isArchived}
          />
        }
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          >
            {/* <Button size="sm" className="dark:bg-gray-300 dark:text-gray-800">
              Erneut senden {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? 'Rechnungen' : 'Rechnung'}{' '}
            </Button> */}
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
};
