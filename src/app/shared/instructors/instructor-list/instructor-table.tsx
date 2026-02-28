'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/instructors/instructor-list/columns';
import useInstructorStore from 'store/fs-manager/instructors';
import { type TInstructor } from 'store/fs-manager/types';
import { Empty, EmptyProductBoxIcon } from 'rizzui';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import toast from 'react-hot-toast';
import { getLocalTimeZone } from '@internationalized/date';
import ActionConfirmationBody from '../../action-confirmation-body';
import ActionConfirmationFooter from '../../action-confirmation-footer';
import { LuArchiveRestore } from 'react-icons/lu';
import { useDisclosure } from '@heroui/react';
import UpdateAvailability from '../availability';
import { useQuery } from '@tanstack/react-query';
import CreateUpdateInstructorView from '@/app/(dashboard)/fs-manager/instructors/create-edit/components/container';
import { InstructorView } from '@/app/(dashboard)/fs-manager/instructors/details';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import ArchiveConfirmationModal from '@/components/ui/archive-confirmation-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import InstructorExportModal from './export-modal';
import { PiArrowLineUpBold } from 'react-icons/pi';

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
  const error = store.instructorError;

  const instructorQuery = useQuery({
    queryKey: [QUERY_KEYS.INSTRUCTORS],
    queryFn: () => instructorApi.getAll(),
  });

  // Handle success (v5 pattern)
  React.useEffect(() => {
    if (instructorQuery.data) {
      store.setInstructor(instructorQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructorQuery.data]);

  if (error) {
    return (
      <div className="flex h-[80%] w-full items-center justify-center gap-5">
        <Empty
          image={<EmptyProductBoxIcon />}
          text="Error fetching instructors."
        />
      </div>
    );
  }

  return (
    <>
      {instructors && (
        <InstructorsList
          isLoading={instructorQuery.isLoading}
          instructors={instructors}
        />
      )}
    </>
  );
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
  status: { type: 'array', value: ['ACTIVE', 'DRAFT'] },
  class: { type: 'array', value: [] },
};

interface IInstructorsList {
  instructors: TInstructor[];
  isLoading: boolean;
}

const InstructorsList: React.FC<IInstructorsList> = ({
  instructors,
  ...props
}) => {
  const { t } = useCommonTranslation();
  const store = useInstructorStore();
  const { openModal, closeModal } = useStackedModal();
  const { isOpen, onClose, onOpen, onOpenChange } = useDisclosure();
  const { canRead, canUpdate, canDelete } = useEntityPermissions('instructors');
  const { showError } = useFeedbackModal();

  const [pageSize, setPageSize] = useState<number>(25);
  const [instructor, setInstructor] = useState<TInstructor>();

  // Filter function
  const applyFilters = (
    data: TInstructor[],
    filters: FilterState,
    searchTerm: string
  ) => {
    const filteredData = data.filter((item) => {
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

    // Sort by first_name in ascending order
    return filteredData.sort((a, b) => {
      const firstNameA = a.first_name?.toLowerCase() || '';
      const firstNameB = b.first_name?.toLowerCase() || '';
      return firstNameA.localeCompare(firstNameB);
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

  const onArchiveItem = useCallback(
    async (id: string) => {
      try {
        const response = await instructorApi.update(id, {
          archived_at: new Date().toISOString() as unknown as Date,
          status: 'Archiviert',
        });
        store.updateInstructor(response.data);
        // Filter out the archived instructor from the list
        tableData.filter((instructor) => instructor.id !== id);
        closeModal();
        toast.success(t('toast.success.archived'));
      } catch (error) {
        showError(t('toast.errors.archiveFailed'), { title: t('error') });
      }
    },
    [t, closeModal, store, showError]
  );

  const onRestoreItem = useCallback(
    async (id: string) => {
      try {
        const response = await instructorApi.update(id, {
          archived_at: null as unknown as Date,
          status: 'Aktiv',
        });
        store.updateInstructor(response.data);
        // Remove the instructor from the list
        tableData.filter((instructor) => instructor.id !== id);
        closeModal();
        toast.success(t('toast.success.restored'));
      } catch (error) {
        showError(t('toast.errors.restoreFailed'), { title: t('error') });
      }
    },
    [showError, t, closeModal, store]
  );

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        await instructorApi.deleteInstructor(id);
        store.removeInstructor(id);
        handleDelete(id);
        closeModal();
        toast.success(t('toast.success.deleted'));
      } catch (error) {
        closeModal();
        if (isAxiosError(error) && error.response?.data?.message) {
          // Show backend error message in an alert modal
          openModal(
            <AlertComponent
              title={t('dialogs.titles.cannotDeleteInstructor')}
              description={error.response.data.message}
              cancelButton={{
                onClick: () => closeModal(),
                label: t('dialogs.buttons.ok'),
                variant: 'solid',
                color: 'primary',
              }}
            />,
            { size: 'lg' }
          );
        } else {
          showError(t('toast.errors.deleteFailed'), { title: t('error') });
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [showError, t, closeModal, openModal]
  );

  const handleConfirmArchive = (id: string) => {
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
  };

  const handleConfirmRestore = (id: string) => {
    if (id) {
      openModal(
        <ActionConfirmationBody
          heading={t('table.actions.restore')}
          description={`${t('dialogs.confirmations.continueAction')}\n${t(
            'dialogs.confirmations.restoreWithId',
            { id }
          )}`}
          icon={<LuArchiveRestore size={'70px'} className="text-warning" />}
          className="bg-warning-50 bg-opacity-50 p-5"
        />,
        {
          noPadding: true,
          isDismissible: true,
          isOpen: true,
          header: <></>,
          footer: (
            <ActionConfirmationFooter
              acceptTitle={t('table.actions.restore')}
              rejectTitle={t('dialogs.buttons.cancel')}
              onAccept={() => onRestoreItem(id)}
              onReject={() => closeModal()}
              color="warning"
            />
          ),
        }
      );
    }
  };

  const handleConfirmDelete = (id: string) => {
    if (id) {
      openModal(
        <DeleteConfirmationModal
          title={t('dialogs.buttons.delete')}
          description={`${t('dialogs.confirmations.actionCannotBeUndone')}\n${t(
            'dialogs.confirmations.deletePermanentWithId',
            { id }
          )}`}
          itemName={`ID: ${id}`}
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
  };

  const onUpdate = React.useCallback(
    (instructor: TInstructor) => {
      openModal(
        <CreateUpdateInstructorView
          onClose={closeModal}
          instructor={instructor as any}
        />,
        {
          size: '5xl',
          className: 'max-w-[1710px]',
          isDismissible: false,
        }
      );
    },
    [store.instructors]
  );
  const onView = React.useCallback(
    (instructor: TInstructor) => {
      openModal(
        <InstructorView onClose={closeModal} instructor={instructor as any} />,
        {
          size: '5xl',
          className: 'max-w-[1710px]',
          isDismissible: false,
        }
      );
    },
    [store.instructors]
  );

  const handleExport = () => {
    const selectedInstructors = instructors.filter((i) =>
      selectedRowKeys.includes(i.id)
    );
    openModal(
      <InstructorExportModal instructors={selectedInstructors} onClose={closeModal} />,
      { size: 'xl' }
    );
  };

  const columns = React.useMemo(
    () =>
      getColumns({
        instructors,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onView: canRead ? onView : undefined,
        t,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onArchiveItem: canUpdate ? handleConfirmArchive : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
        onUpdate: canUpdate ? onUpdate : undefined,
        onOpenAvailability: canUpdate
          ? (data) => {
              setInstructor(data);
              onOpen();
            }
          : undefined,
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
      canRead,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'instructor-table-data'
  );

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <>
      {instructor && (
        <UpdateAvailability
          onClose={onClose}
          onOpenChange={onOpenChange}
          isOpen={isOpen}
          instructor={instructor}
        />
      )}
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading || props.isLoading}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: columnMinWidth }}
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
          >
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {t('instructorExport.button')}
            </Button>
          </TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
};
