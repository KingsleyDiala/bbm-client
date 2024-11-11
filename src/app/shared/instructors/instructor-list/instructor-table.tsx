'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
// import { Button } from '@/components/ui/button';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/instructors/instructor-list/columns';
import useInstructorStore from 'store/fs-manager/instructors';
import { invoiceData } from '@/data/invoice-data';
import type { TInstructor } from 'store/fs-manager/types';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import { getLocalTimeZone } from '@internationalized/date';

// Dynamic imports
const FilterElement = dynamic(
  () => import('@/app/shared/instructors/instructor-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

export default function InstructorTable() {
  // Initialize the get values from store
  const store = useInstructorStore();
  const instructors = store.instructors;
  const loading = store.isInstructorLoading;
  const error = store.instructorError;

  useEffect(() => {
    if (instructors?.length > 0) {
      instructors.forEach((instructor: any) => {
        // Random number to 35
        const random = Math.floor(Math.random() * 35 + 1);
        instructor.avatar = invoiceData[random].avatar;
      });
    }
  }, [loading]);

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
          text="Error fetching instructors."
        />
        ;
      </div>
    );
  }

  return <>{instructors && <InstructorsList instructors={instructors} />}</>;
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
    ? string[]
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
  createdAt: { type: 'date', value: [null, null] },
  status: { type: 'array', value: [] },
  class: { type: 'array', value: [] },
};

interface IInstructorsList {
  instructors: TInstructor[];
}

const InstructorsList: React.FC<IInstructorsList> = ({ instructors }) => {
  const store = useInstructorStore();

  const [pageSize, setPageSize] = useState<number>(25);
  const [showArchive, setShowArchive] = useState<boolean>(true);
  const [isArchived, setIsArchived] = useState<string>('Ausblenden');
  // @ts-ignore
  const [studentList, setStudentList] = useState<TInstructor[]>(
    instructors.filter((instructor) => instructor?.archived_at === null) || []
  );

  // Filter function
  const applyFilters = (
    data: TInstructor[],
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
      // if (
      //   filters?.branch?.value?.length &&
      //   filters.branch.value.some((value: string) => value !== '')
      // ) {
      //   if (!filters.branch.value?.includes(item.branch?.id)) return false;
      // }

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

      // Filter by date range
      if (filters?.createdAt?.value?.length === 2 && item.created_at) {
        const [startDate, endDate] = filters.createdAt.value;
        if (startDate && endDate) {
          const studentDate = new Date(item.created_at).toLocaleDateString();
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
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(instructors, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Hides archived instructors
  const onBlendOutArchive = useCallback(() => {
    localStorage.setItem(
      'instructor-table-filter',
      JSON.stringify({ isArchived: 'Ausblenden' })
    );
    setIsArchived('Ausblenden');
    setStudentList(
      instructors.filter((instructor) => instructor?.archived_at === null)
    );
    setShowArchive(false);
  }, []);

  // Shows archived instructors
  const onBlendInArchive = useCallback(() => {
    localStorage.setItem(
      'instructor-table-filter',
      JSON.stringify({ isArchived: 'Einblenden' })
    );
    setIsArchived('Einblenden');
    setStudentList(instructors);
    setShowArchive(true);
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      const response = await instructorApi.update({
        id,
        archived_at: new Date().toISOString() as unknown as Date,
        status: 'Archiviert',
      });
      store.updateInstructor(response.data);
      // Filter out the archived instructor from the list
      tableData.filter((instructor) => instructor.id !== id);
      toast.success('Schüler erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des Schülers');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await instructorApi.update({
        id,
        archived_at: null as unknown as Date,
        status: 'Aktiv',
      });
      store.updateInstructor(response.data);
      // Remove the instructor from the list
      tableData.filter((instructor) => instructor.id !== id);
      toast.success('Schüler erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Schülers');
    }
  }, []);

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await instructorApi.update({
        id,
        deleted_at: new Date().toISOString() as unknown as Date,
      });
      store.removeInstructor(id);
      handleDelete(id);
      toast.success('Schüler gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen des Schülers');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns = React.useMemo(
    () =>
      getColumns({
        instructors,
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
      onArchiveItem,
      onRestoreItem,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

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
