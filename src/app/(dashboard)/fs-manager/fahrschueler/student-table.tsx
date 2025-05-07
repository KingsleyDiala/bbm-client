'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/student/student-list/columns';
import useStudentStore from 'store/fs-manager/students';
import type { TStudent } from 'store/fs-manager/types';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import studentApi from '@/data/api/fs-manager/students-api';
import toast from 'react-hot-toast';
import { getLocalTimeZone } from '@internationalized/date';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import { IoArchiveOutline } from 'react-icons/io5';
import { BsTrash3 } from 'react-icons/bs';
import ActionConfirmationBody from '@/app/shared/action-confirmation-body';
import ActionConfirmationFooter from '@/app/shared/action-confirmation-footer';
import { LuArchiveRestore } from 'react-icons/lu';
import { StudentDetailsView } from './details';
import { useQuery } from 'react-query';
import CreateStudentFormView from './create-edit/components/container';
import NewStudentEntryView from './details/new-entry/view';
import { useModal } from '@/app/shared/modal-views/use-modal';
import { useTheme } from 'next-themes';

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

  const apiRequest = useQuery('students', studentApi.getAll, {
    // Cache settings: data remains fresh for 5 minutes, cached for 30 minutes
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes

    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 60 * 1000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => {
      store.setStudents(data.data);
    },
    onError: (error: unknown) => {
      const errorMessage =
        (error as Error).message ||
        'Beim Laden der Schüler ist ein Fehler aufgetreten.';
      store.setStudentError((error as Error).message);
      toast.error(`Schüler konnten nicht geladen werden: ${errorMessage}`);
    },
    onSettled: () => {
      store.setIsStudentLoading(false);
    },
  });

  if (apiRequest.error) {
    return (
      <div className="flex h-[80%] w-full items-center justify-center gap-5">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Fehler beim Abrufen von Schülern."
        />
        ;
      </div>
    );
  }

  return (
    <>
      {students && (
        <StudentsList isLoading={apiRequest.isLoading} students={students} />
      )}
    </>
  );
}

interface IFilterCriteriaBase<T> {
  type: T;
  value: any;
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
  status: { type: 'array', value: ['Aktiv', 'Entwurf', 'Inaktiv'] },
  isArchived: { type: 'boolean', value: false },
  branch: { type: 'array', value: [] },
  class: { type: 'array', value: [] },
  benefactor: { type: 'array', value: [] },
  instructor: { type: 'array', value: [] },
  priceList: { type: 'array', value: [] },
  course: { type: 'array', value: [] },
  paymentMethod: { type: 'array', value: [] },
};

interface IStudentList {
  students: TStudent[];
  isLoading: boolean;
}

const StudentsList: React.FC<IStudentList> = ({ students, ...props }) => {
  const store = useStudentStore();

  const [pageSize, setPageSize] = useState<number>(15);

  const [_, copyToClipboard] = useCopyToClipboard();
  const { openModal, closeModal } = useCustomModal();
  const { openModal: openRizzModal, closeModal: closeRzzModal } = useModal();
  const theme = useTheme();

  // Filter function
  const applyFilters = (
    data: TStudent[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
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
        if (
          !filters.status.value
            ?.map((x: string) => x.toLocaleLowerCase())
            .includes(item.status?.toLocaleLowerCase())
        )
          return false;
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

      // Filter by payment method
      if (
        filters?.paymentMethod?.value?.length &&
        filters.paymentMethod.value.some((value: string) => value !== '')
      ) {
        if (
          !item.payment_methods?.some(
            (method) => filters.paymentMethod?.value?.includes(method.id)
          )
        )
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
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(students, pageSize, applyFilters, filterState);

  // Handle selected students (Export function)
  React.useEffect(() => {
    const students = store.students.filter((student) =>
      selectedRowKeys.includes(student.id)
    );
    store.setSelectedStudents(students);
  }, [selectedRowKeys]);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      const response = await studentApi.update(id, {
        archived_at: new Date().toISOString(),
        status: 'Archiviert',
      });
      store.updateStudent(response.data);
      // Filter out the archived student from the list
      tableData.filter((student) => student.id !== id);
      toast.success('Schüler erfolgreich archiviert');
      closeModal();
    } catch (error) {
      toast.error('Fehler beim Archivieren des Schülers');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await studentApi.update(id, {
        archived_at: null,
        status: 'Aktiv',
      });
      store.updateStudent(response.data);
      // Remove the student from the list
      tableData.filter((student) => student.id !== id);
      toast.success('Schüler erfolgreich wiederhergestellt');
      closeModal();
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des Schülers');
    }
  }, []);

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await studentApi.update(id, {
        deleted_at: new Date().toISOString(),
      });
      store.removeStudent(id);
      handleDelete(id);
      closeModal();
      toast.success('Schüler gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen des Schülers');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success('ID kopiert');
  };

  const handleConfirmArchive = (id: string) => {
    if (id) {
      openModal({
        size: 'lg',
        backdrop: 'opaque',
        view: (
          <ActionConfirmationBody
            heading="Schüler archiveiern"
            description={`Bist du sicher, dass du mit dieser Aktion fortfahren möchtest?
              Der Schüler mit der ID ${id} wird archiviert.`}
            icon={<IoArchiveOutline size={'70px'} className="text-warning" />}
            className="bg-warning-50 bg-opacity-50 p-5"
          />
        ),
        isDismissible: true,
        isOpen: true,
        header: <></>,
        footer: (
          <ActionConfirmationFooter
            acceptTitle="Archivieren"
            rejectTitle="Abbrechen"
            onAccept={() => onArchiveItem(id)}
            onReject={() => closeModal()}
            color="warning"
          />
        ),
      });
    }
  };

  const handleConfirmRestore = (id: string) => {
    if (id) {
      openModal({
        size: 'lg',
        backdrop: 'opaque',
        view: (
          <ActionConfirmationBody
            heading="Schüler wiederherstellen"
            description={`Bist du sicher, dass du mit dieser Aktion fortfahren möchtest?
              Der Schüler mit der ID ${id} wird wiederhergestellt.`}
            icon={<LuArchiveRestore size={'70px'} className="text-warning" />}
            className="bg-warning-50 bg-opacity-50 p-5"
          />
        ),
        isDismissible: true,
        isOpen: true,
        header: <></>,
        footer: (
          <ActionConfirmationFooter
            acceptTitle="Wiederherstellen"
            rejectTitle="Abbrechen"
            onAccept={() => onRestoreItem(id)}
            onReject={() => closeModal()}
            color="warning"
          />
        ),
      });
    }
  };

  const handleConfirmDelete = (id: string) => {
    if (id) {
      openModal({
        size: 'lg',
        backdrop: 'opaque',
        view: (
          <ActionConfirmationBody
            heading="Schüler löschen"
            description={`Diese Aktion kann nicht rückgängig
              gemacht werden. Der Schüler mit der ID
              ${id}
              wird dauerhaft gelöscht.`}
            className={'bg-red-50 px-5 py-5 dark:bg-red-950 dark:bg-opacity-30'}
            icon={<BsTrash3 size={'70px'} className="mt-3 text-red" />}
          />
        ),
        isDismissible: true,
        isOpen: true,
        header: <></>,
        footer: (
          <ActionConfirmationFooter
            acceptTitle="Löschen"
            rejectTitle="Abbrechen"
            onAccept={() => onDeleteItem(id)}
            onReject={() => closeModal()}
            color="danger"
          />
        ),
      });
    }
  };

  const onViewStudent = (student: TStudent) => {
    openModal({
      view: <StudentDetailsView onClose={closeModal} student={student} />,
      size: '5xl',
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      className: 'max-w-[1900px] dark:bg-gray-30',
      isDismissible: false,
    });
  };

  const onUpdateStudent = (student: TStudent) => {
    openModal({
      view: <CreateStudentFormView onClose={closeModal} student={student} />,
      size: '5xl',
      className: 'max-w-[1710px]',
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      isDismissible: false,
    });
  };

  const onNewEntry = (student: TStudent) => {
    openRizzModal({
      view: (
        <NewStudentEntryView closeModal={closeRzzModal} student={student} />
      ),
      customSize: '700px',
    });
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        students,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem: handleConfirmDelete,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem: handleConfirmArchive,
        onRestoreItem: handleConfirmRestore,
        onCopy: handleCopyToClipboard,
        onViewStudent,
        onUpdateStudent,
        onNewEntry,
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

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <>
      <ControlledTable
        scroll={{ x: columnMinWidth }}
        variant="modern"
        data={tableData}
        isLoading={isLoading || props.isLoading}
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
