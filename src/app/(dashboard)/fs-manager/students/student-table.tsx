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
import { IoArchiveOutline } from 'react-icons/io5';
import { BsTrash3 } from 'react-icons/bs';
import { LuArchiveRestore } from 'react-icons/lu';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';

import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

// Dynamic imports
const FilterElement = dynamic(
  () => import('@/app/shared/student/student-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});
const StudentEditForm = dynamic(() => import('./edit'), { ssr: false });
const ActionConfirmationBody = dynamic(
  () => import('@/app/shared/action-confirmation-body'),
  { ssr: false }
);
const ActionConfirmationFooter = dynamic(
  () => import('@/app/shared/action-confirmation-footer'),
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
        (apiRequest.error as Error).message || t('studentEntries.studentLoadError');
      store.setStudentError((apiRequest.error as Error).message);
      toast.error(`${t('studentEntries.studentLoadFailure')}: ${errorMessage}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiRequest.error]);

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
        <StudentsList
          isLoading={apiRequest.isLoading}
          students={students}
        />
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

  // Permission checks for student CRUD operations
  const { canRead, canUpdate, canDelete } = useEntityPermissions('students');

  // Dynamic filter state with raw API values (not translated)
  const getFilterState = React.useCallback(
    (): IFilterState => ({
      balance: { type: 'range', value: ['', ''] },
      registration_date: { type: 'date', value: [null, null] },
      status: {
        type: 'array',
        value: ['Aktiv', 'Entwurf', 'Inaktiv'],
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
          status: 'Archived',
        });
        store.updateStudent(response.data);
        // Filter out the archived student from the list
        tableData.filter((student) => student.id !== id);
        toast.success(t('toast.success.archived'));
        closeModal();
      } catch (error) {
        toast.error(t('toast.errors.archiveError'));
      }
    },
    [tableData, store, closeModal, t]
  );

  const onRestoreItem = useCallback(
    async (id: string) => {
      try {
        const response = await studentApi.update(id, {
          archived_at: null,
          status: 'Active',
        });
        store.updateStudent(response.data);
        // Remove the student from the list
        tableData.filter((student) => student.id !== id);
        toast.success(t('toast.success.restored'));
        closeModal();
      } catch (error) {
        toast.error(t('toast.errors.restoreError'));
      }
    },
    [tableData, store, closeModal, t]
  );

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await studentApi.deleteStudent(id);
      store.removeStudent(id);
      handleDelete(id);
      closeModal();
      toast.success(t('toast.success.deleted'));
    } catch (error) {
      toast.error(t('toast.errors.deleteError'));
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyToClipboard = (value: string) => {
    copyToClipboard(value);
    toast.success(t('toast.success.copiedToClipboard'));
  };

  const handleConfirmArchive = useCallback(
    (id: string) => {
      if (id) {
        const safeId = id || 'unknown';
        const description =
          safeId && safeId !== 'unknown'
            ? t('dialogs.confirmations.archiveWithId', { id: safeId })
            : t('dialogs.confirmations.archive');

        openModal(
          <ActionConfirmationBody
            heading={t('dialogs.titles.archive')}
            description={description}
            icon={<IoArchiveOutline size={'70px'} className="text-info mt-3" />}
          />,
          {
            size: 'lg',
            isDismissible: true,
            noPadding: true,
            isOpen: true,
            header: <></>,
            footer: (
              <ActionConfirmationFooter
                acceptTitle={t('dialogs.buttons.archive')}
                rejectTitle={t('dialogs.buttons.cancel')}
                onAccept={() => onArchiveItem(id)}
                onReject={() => closeModal()}
                color="warning"
              />
            ),
          }
        );
      }
    },
    [t]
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
          <ActionConfirmationBody
            heading={t('dialogs.titles.restore')}
            description={description}
            icon={<LuArchiveRestore size={'70px'} className="text-warning" />}
            className="bg-warning-50 bg-opacity-50 p-5"
          />,
          {
            size: 'lg',
            noPadding: true,
            isDismissible: true,
            isOpen: true,
            header: <></>,
            footer: (
              <ActionConfirmationFooter
                acceptTitle={t('dialogs.buttons.restore')}
                rejectTitle={t('dialogs.buttons.cancel')}
                onAccept={() => onRestoreItem(id)}
                onReject={() => closeModal()}
                color="warning"
              />
            ),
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
          <ActionConfirmationBody
            heading={t('dialogs.titles.delete')}
            description={description}
            className={'bg-red-50 px-5 py-5 dark:bg-red-950 dark:bg-opacity-30'}
            icon={<BsTrash3 size={'70px'} className="mt-3 text-red" />}
          />,
          {
            size: 'lg',
            isDismissible: true,
            noPadding: true,
            isOpen: true,
            header: <></>,
            footer: (
              <ActionConfirmationFooter
                acceptTitle={t('dialogs.buttons.delete')}
                rejectTitle={t('dialogs.buttons.cancel')}
                onAccept={() => onDeleteItem(id)}
                onReject={() => closeModal()}
                color="danger"
              />
            ),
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
            {/* <Button size="sm" className="dark:bg-gray-300 dark:text-gray-800">
              {t('buttons.resend')} {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? t('documents.invoices') : t('documents.invoice')}{' '}
            </Button> */}
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
};
