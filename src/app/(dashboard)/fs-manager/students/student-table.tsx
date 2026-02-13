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
import { getLocalTimeZone } from '@internationalized/date';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import toast from 'react-hot-toast';

import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import StudentExportModal from './export-modal';
import { Button } from '@/components/ui/button';
import { PiArrowLineUpBold } from 'react-icons/pi';

// Dynamic imports
const FilterElement = dynamic(
  () => import('@/app/shared/student/student-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});
const StudentEditForm = dynamic(() => import('./edit'), { ssr: false });
const DeleteConfirmationModal = dynamic(
  () => import('@/components/ui/delete-confirmation-modal'),
  { ssr: false }
);
const ArchiveConfirmationModal = dynamic(
  () => import('@/components/ui/archive-confirmation-modal'),
  { ssr: false }
);
const RestoreConfirmationModal = dynamic(
  () => import('@/components/ui/restore-confirmation-modal'),
  { ssr: false }
);
const StudentDetailsView = dynamic(
  () => import('./details/student-details-view'),
  {
    ssr: false,
  }
);
const NewStudentEntryView = dynamic(() => import('./details/new-entry/view'), {
  ssr: false,
});

export default function StudentsTable() {
  // Initialize the get values from store
  const store = useStudentStore();
  const students = store.students;
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  const apiRequest = useQuery({
    queryKey: [QUERY_KEYS.STUDENTS],
    queryFn: studentApi.getAll,
  });

  // Handle success (v5 pattern)
  React.useEffect(() => {
    if (apiRequest.data) {
      store.setStudents(apiRequest.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRequest.data]);

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (apiRequest.error) {
      const errorMessage =
        (apiRequest.error as Error).message ||
        t('studentEntries.studentLoadError');
      store.setStudentError((apiRequest.error as Error).message);
      showError(`${t('studentEntries.studentLoadFailure')}: ${errorMessage}`, {
        title: t('error'),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRequest.error, showError]);

  // Handle settled (v5 pattern)
  React.useEffect(() => {
    if (!apiRequest.isFetching) {
      store.setIsStudentLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRequest.isFetching]);

  if (apiRequest.error) {
    return (
      <div className="flex h-[80%] w-full items-center justify-center gap-5">
        <Empty
          image={<EmptyProductBoxIcon />}
          text={t('studentEntries.studentFetchError')}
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

interface IStudentList {
  students: TStudent[];
  isLoading: boolean;
}

const StudentsList: React.FC<IStudentList> = ({ students, ...props }) => {
  const store = useStudentStore();
  const { t } = useCommonTranslation();
  const tDashboard = useTranslations('dashboard');
  const { showError } = useFeedbackModal();

  // Permission checks for student CRUD operations
  const { canRead, canUpdate, canDelete } = useEntityPermissions('students');

  // Dynamic filter state with raw API values (not translated)
  const getFilterState = React.useCallback(
    (): IFilterState => ({
      balance: { type: 'range', value: ['', ''] },
      registration_date: { type: 'date', value: [null, null] },
      status: {
        type: 'array',
        value: [
          'ACTIVE',
          'QUIT',
          'TRANSFERRED_OUT',
          'TRANSFERRED_IN',
          'COMPLETED',
          'SUSPENDED',
        ],
      },
      isArchived: { type: 'boolean', value: false },
      branch: { type: 'array', value: [] },
      class: { type: 'array', value: [] },
      benefactor: { type: 'array', value: [] },
      instructor: { type: 'array', value: [] },
      priceList: { type: 'array', value: [] },
      course: { type: 'array', value: [] },
      paymentMethod: { type: 'array', value: [] },
    }),
    []
  );

  const [pageSize, setPageSize] = useState<number>(15);

  const [_, copyToClipboard] = useCopyToClipboard();
  const { openModal, closeModal } = useStackedModal();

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
  } = useTable(students, pageSize, applyFilters, getFilterState());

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

  const onArchiveItem = useCallback(
    async (id: string) => {
      try {
        const response = await studentApi.update(id, {
          archived_at: new Date().toISOString(),
          status: 'ARCHIVED',
        });
        store.updateStudent(response.data);
        // Filter out the archived student from the list
        tableData.filter((student) => student.id !== id);
        toast.success(t('toast.success.archived'));
        closeModal();
      } catch (error: unknown) {
        closeModal();
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.archiveError'),
          { title: t('error') }
        );
      }
    },
    [tableData, store, closeModal, t, showError]
  );

  const onRestoreItem = useCallback(
    async (id: string) => {
      try {
        const response = await studentApi.update(id, {
          archived_at: null,
          status: 'ACTIVE',
        });
        store.updateStudent(response.data);
        // Remove the student from the list
        tableData.filter((student) => student.id !== id);
        toast.success(t('toast.success.restored'));
        closeModal();
      } catch (error: unknown) {
        closeModal();
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.restoreError'),
          { title: t('error') }
        );
      }
    },
    [tableData, store, closeModal, t, showError]
  );

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await studentApi.deleteStudent(id);
        store.removeStudent(id);
        handleDelete(id);
        closeModal();
        toast.success(t('toast.success.deleted'));
      } catch (error: unknown) {
        closeModal();
        const err = error as { response?: { data?: { message?: string } }; message?: string };
        showError(
          err?.response?.data?.message ||
            err?.message ||
            t('toast.errors.deleteError'),
          { title: t('error') }
        );
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [showError]
  );

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success(t('toast.success.copiedToClipboard'));
  };

  const handleConfirmArchive = useCallback(
    (id: string) => {
      if (id) {
        openModal(
          <ArchiveConfirmationModal
            title={t('dialogs.titles.archive')}
            description={t('dialogs.confirmations.archiveWithId', { id })}
            itemName={`ID: ${id}`}
            onConfirm={async () => await onArchiveItem(id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
          }
        );
      }
    },
    [t, openModal, closeModal, onArchiveItem]
  );
  const handleConfirmRestore = useCallback(
    (id: string) => {
      if (id) {
        const safeId = id || 'unknown';
        const description =
          safeId && safeId !== 'unknown'
            ? t('dialogs.confirmations.restoreWithId', { id: safeId })
            : t('dialogs.confirmations.restore');

        openModal(
          <RestoreConfirmationModal
            title={t('dialogs.titles.restore')}
            description={description}
            itemName={safeId !== 'unknown' ? `ID: ${safeId}` : undefined}
            onConfirm={async () => await onRestoreItem(id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
          }
        );
      }
    },
    [openModal, closeModal, onRestoreItem, t]
  );

  const handleConfirmDelete = useCallback(
    (id: string) => {
      if (id) {
        const safeId = id || 'unknown';
        const description =
          safeId && safeId !== 'unknown'
            ? t('dialogs.confirmations.deletePermanentWithId', { id: safeId })
            : t('dialogs.confirmations.deletePermanent');

        openModal(
          <DeleteConfirmationModal
            title={t('dialogs.titles.delete')}
            description={description}
            itemName={safeId !== 'unknown' ? `ID: ${safeId}` : undefined}
            onConfirm={() => onDeleteItem(id)}
            onClose={closeModal}
          />,
          {
            size: 'md',
            isDismissible: true,
            isOpen: true,
          }
        );
      }
    },
    [openModal, closeModal, onDeleteItem, t]
  );

  const onViewStudent = useCallback(
    (student: TStudent) => {
      openModal(<StudentDetailsView onClose={closeModal} student={student} />, {
        className: 'max-w-[1900px]',
      });
    },
    [openModal, closeModal]
  );

  const onUpdateStudent = useCallback(
    (student: TStudent) => {
      openModal(
        <StudentEditForm
          student={student}
          onSuccess={closeModal}
          onCancel={closeModal}
        />,
        {
          size: '5xl',
          className: 'max-w-[1710px]',
        }
      );
    },
    [openModal, closeModal]
  );

  const onNewEntry = useCallback(
    (student: TStudent) => {
      openModal(
        <NewStudentEntryView closeModal={closeModal} student={student} />,
        {
          size: '2xl',
          noPadding: true,
        }
      );
    },
    [openModal, closeModal]
  );

  const onViewDocuments = useCallback(
    (student: TStudent) => {
      // Import dynamically to avoid circular dependencies
      import('@/components/student-documents/student-documents-modal').then(
        (module) => {
          const StudentDocumentsModal = module.default;
          openModal(
            <StudentDocumentsModal student={student} onClose={closeModal} />,
            {
              className: 'max-w-[1200px]',
            }
          );
        }
      );
    },
    [openModal, closeModal]
  );

  const handleExport = () => {
    const selectedStudents = students.filter((s) =>
      selectedRowKeys.includes(s.id)
    );
    openModal(
      <StudentExportModal students={selectedStudents} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        students,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        onCopy: handleCopyToClipboard,
        onViewStudent: canRead ? onViewStudent : undefined,
        onUpdateStudent: canUpdate ? onUpdateStudent : undefined,
        onNewEntry: canUpdate ? onNewEntry : undefined,
        onViewDocuments: canRead ? onViewDocuments : undefined,
        t: tDashboard,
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
      onViewDocuments,
      canRead,
      canUpdate,
      canDelete,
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
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('studentExport.button')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
};
