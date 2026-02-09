'use client';

import { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import useTrainingHoursStore from 'store/fs-manager/finsuite/training-hours-store';
import { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import trainingHourApi from '@/data/api/fs-manager/finSuite/training-details';
import { IFilterState } from '../../instructors/instructor-list/instructor-table';
import FilterElement from './filter-element';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import ArchiveConfirmationModal from '@/components/ui/archive-confirmation-modal';
import TrainingHoursFormModalView from '../modal/create-edit-training-hours';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface TrainingHoursTableProps {
  className?: string;
  data: TTrainingHour[];
  isLoading?: boolean;
  canEditItem?: boolean;
  canDeleteItem?: boolean;
  canArchiveItem?: boolean;
}

const TrainingHoursTable = ({
  className,
  data,
  isLoading: propsLoading,
  canEditItem = true,
  canDeleteItem = true,
  canArchiveItem = true,
}: TrainingHoursTableProps) => {
  const { t } = useCommonTranslation();
  const tTables = useTranslations('forms.tables.trainingHours');
  const tCommon = useTranslations('common');
  const store = useTrainingHoursStore();
  const [pageSize, setPageSize] = useState(10);
  const priceLists = store.trainingHours;
  const queryClient = useQueryClient();
  const confirmationModal = useConfirmationModal();
  const { closeModal, openModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const filterState: IFilterState = {
    status: {
      type: 'array',
      value: ['AKTIV'],
    },
    class: { type: 'array', value: [] },
    type: { type: 'array', value: [] },
    instructor: { type: 'array', value: [] },
  };

  // Handles archiving record
  const onArchive = useCallback(
    async (id: string) => {
      openModal(
        <ArchiveConfirmationModal
          title={t('dialogs.buttons.archive')}
          description={t('dialogs.confirmations.archive')}
          itemName={`ID: ${id}`}
          onConfirm={async () => {
            try {
              const response = await trainingHourApi.update(id, {
                archived_at: new Date().toISOString(),
              });
              queryClient.invalidateQueries({ queryKey: ['training-details'] });
              // @ts-ignore
              store.updateTrainingHour(response.data);
              toast.success(t('toast.success.archived'));
              closeModal();
            } catch (error) {
              showError(t('toast.errors.archiveFailed'), { title: t('error') });
            }
          }}
          onClose={closeModal}
        />,
        {
          size: 'md',
          isDismissible: true,
        }
      );
    },
    [t, openModal, closeModal, queryClient, store, showError]
  );

  // Handle delete
  const onDelete = useCallback(
    async (id: string) => {
      openModal(
        <DeleteConfirmationModal
          title={t('dialogs.buttons.delete')}
          description={t('dialogs.confirmations.deletePermanent')}
          itemName={`ID: ${id}`}
          onConfirm={async () => {
            try {
              await trainingHourApi.update(id, {
                deleted_at: new Date().toISOString(),
              });
              store.removeTrainingHour(id);
              toast.success(t('toast.success.deleted'));
              closeModal();
            } catch (error) {
              showError(t('toast.errors.deleteFailed'), { title: t('error') });
            }
          }}
          onClose={closeModal}
        />,
        {
          size: 'md',
          isDismissible: true,
          isOpen: true,
        }
      );
    },
    [openModal, closeModal, store, t]
  );

  // Handle restore
  const onRestore = useCallback(async (id: string) => {
    confirmationModal({
      title: t('table.actions.restore'),
      description: t('dialogs.confirmations.restore'),
      confirmLabel: t('table.actions.restore'),
      confirmColor: 'primary',
      onConfirm: async () => {
        try {
          const response = await trainingHourApi.update(id, {
            archived_at: null,
          });
          queryClient.invalidateQueries({ queryKey: ['training-details'] });
          store.updateTrainingHour(response.data);
          toast.success(t('toast.success.restored'));
          closeModal();
        } catch (error) {
          showError(t('toast.errors.restoreFailed'), { title: t('error') });
        }
      },
    });
  }, []);

  // Update onEditItem to open modal directly, no confirmation
  const onEditItem = (id: string) => {
    const record = store.getTrainingHour(id);
    if (record) {
      // Open modal for editing
      openModal(
        <TrainingHoursFormModalView
          trainingHour={record}
          onClose={closeModal}
        />
      );
    }
  };

  const applyFilters = (
    data: TTrainingHour[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
      }

      // Filter by class
      if (
        filters?.class?.value?.length &&
        filters.class.value.some((value: string) => value !== '')
      ) {
        if (!filters.class?.value?.includes(item.class.id)) return false;
      }

      // Filter by type
      if (
        filters.type?.value?.length &&
        filters.type.value.some((value: string) => value !== '')
      ) {
        if (!filters.type.value.includes(item.type)) return false;
      }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        const status = item.archived_at ? 'ARCHIVIERT' : 'AKTIV';

        if (!filters.status.value?.includes(status)) return false;
      }

      // Add other filter conditions as needed
      return true;
    });
  };

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    searchTerm,
    handleSearch,
    filters,
    updateFilter,
    handleReset,
    isFiltered,
  } = useTable(data, pageSize, applyFilters, filterState);

  const columns = useMemo(
    () =>
      getColumns({
        data: priceLists,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchive: canArchiveItem ? onArchive : undefined,
        onRestore: canArchiveItem ? onRestore : undefined,
        onDelete: canDeleteItem ? onDelete : undefined,
        onEditItem: canEditItem ? onEditItem : undefined,
        t: tTables,
        tCommon,
        canEditItem,
        canDeleteItem,
        canArchiveItem,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onArchive,
      handleRowSelect,
      handleSelectAll,
    ]
  );
  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns,
    'training-hours-table-data'
  );

  const selectedData = priceLists.filter((item) =>
    selectedRowKeys.includes(item.id.toString())
  );
  function handleExportData() {
    exportToCSV(
      selectedData,
      'Id,Name, Category,Description,IsActive',
      `Filialen_${selectedData.length}`
    );
  }

  const minWidth = visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading || propsLoading}
        data={tableData}
        scroll={{ x: minWidth }}
        // @ts-ignore
        columns={visibleColumns}
        variant="modern"
        rowKey={(record) => record.id}
        showLoadingText
        showSearch
        showHeader
        className="w-full text-sm"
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
              ids.forEach((id) => onArchive(id));
            }}
          >
            <Button
              size="sm"
              onClick={() => handleExportData()}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              {t('table.download' as any)} {selectedRowKeys.length}
              {selectedRowKeys.length > 1
                ? t('table.files' as any)
                : t('table.file' as any)}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default TrainingHoursTable;
