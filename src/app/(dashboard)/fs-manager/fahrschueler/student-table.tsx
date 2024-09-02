'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/student/student-list/columns';
import useStudentStore from 'store/fs-manager/students';
import { invoiceData } from '@/data/invoice-data';
import type { TStudent } from 'store/fs-manager/types';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import studentApi from '@/data/api/fs-manager/students-data';
import toast from 'react-hot-toast';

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

  useEffect(() => {
    if (students?.length > 0) {
      students.forEach((student: any) => {
        // Random number to 35
        const random = Math.floor(Math.random() * 35 + 1);
        student.avatar = invoiceData[random].avatar;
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
  balance: { type: 'range', value: ['', ''] },
  registration_date: { type: 'date', value: [null, null] },
  dueDate: { type: 'date', value: [null, null] },
  status: { type: 'array', value: [] },
  archiveStatus: { type: 'boolean', value: false },
  branch: { type: 'array', value: [] },
  class: { type: 'array', value: [] },
  benefactors: { type: 'array', value: [] },
};

interface IStudentList {
  students: TStudent[];
}

const StudentsList: React.FC<IStudentList> = ({ students }) => {
  const store = useStudentStore();

  const [pageSize, setPageSize] = useState<number>(25);
  const [showArchive, setShowArchive] = useState<boolean>(true);
  const [archiveStatus, setArchiveStatus] = useState<string>('Ausblenden');
  // @ts-ignore
  const [studentList, setStudentList] = useState<TStudent[]>(
    students.filter((student) => student?.archived_at === null) || []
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
  } = useTable(studentList, pageSize, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onShowArchived = useCallback(() => {
    setStudentList(students.filter((student) => student?.archived_at !== null));
  }, []);

  const onHideArchived = useCallback(() => {
    setStudentList(students.filter((student) => student?.archived_at === null));
  }, []);

  // Hides archived students
  const onBlendOutArchive = useCallback(() => {
    localStorage.setItem(
      'student-table-filter',
      JSON.stringify({ archiveStatus: 'Ausblenden' })
    );
    setArchiveStatus('Ausblenden');
    setStudentList(students.filter((student) => student?.archived_at === null));
    setShowArchive(false);
  }, []);

  // Shows archived students
  const onBlendInArchive = useCallback(() => {
    localStorage.setItem(
      'student-table-filter',
      JSON.stringify({ archiveStatus: 'Einblenden' })
    );
    setArchiveStatus('Einblenden');
    setStudentList(students);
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
            onHideArchive={onHideArchived}
            onShowArchive={onShowArchived}
            isFiltered={isFiltered}
            filters={filters}
            updateFilter={updateFilter}
            handleReset={handleReset}
            showArchive={showArchive}
            onBlendInArchive={onBlendInArchive}
            onBlendOutArchive={onBlendOutArchive}
            archiveStatus={archiveStatus}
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
            <Button size="sm" className="dark:bg-gray-300 dark:text-gray-800">
              Erneut senden {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? 'Rechnungen' : 'Rechnung'}{' '}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
};
