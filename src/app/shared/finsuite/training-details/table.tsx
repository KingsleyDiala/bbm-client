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
import { useQueryClient } from 'react-query';
import useTrainingDetailsStore from 'store/fs-manager/finsuite/training-details-stroe';
import { TTrainingDetail } from '@/data/api/helper/fahrschule/finSuite/training-details';
import trainingDetailApi from '@/data/api/fs-manager/finSuite/training-details';
import { IFilterState } from '../../instructors/instructor-list/instructor-table';
import FilterElement from './filter-element';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import TrainingDetailsFormModalView from '../modal/create-edit-training-details';
import { useAlertDialog } from '@/hooks/use-alert-dialog';

const TrainingDetailsTable = (props: {
  className?: string;
  data: TTrainingDetail[];
  isLoading?: boolean;
}) => {
  const store = useTrainingDetailsStore();
  const [pageSize, setPageSize] = useState(10);
  const priceLists = store.trainingDetails;
  const queryClient = useQueryClient();
  const { openModal, closeModal } = useCustomModal();
  const { showDialog } = useAlertDialog();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const filterState: IFilterState = {
    status: {
      type: 'array',
      value: [],
    },
    class: { type: 'array', value: [] },
    type: { type: 'array', value: [] },
    instructor: { type: 'array', value: [] },
  };

  // Handles archiving record
  const onArchive = useCallback(async (id: string) => {
    try {
      const response = await trainingDetailApi.update(id, {
        archived_at: new Date().toISOString(),
      });
      queryClient.invalidateQueries(['training-details']);
      // @ts-ignore
      store.updateTrainingDetail(response.data);
      toast.success('Eintrag archiviert');
    } catch (error) {
      toast.error('Fehler bei der Archivierung');
    }
  }, []);

  // Handle delete
  const onDelete = useCallback(async (id: string) => {
    showDialog({
      title: 'Bist du dir sicher?',
      description:
        'Dieser Eintrag wird endgültig gelöscht. Bist du sicher, dass du fortfahren möchtest?',
      action: {
        text: 'Löschen',
        onClick: () => onDeleteCallback(id),
        variant: 'destructive',
      },
      cancel: { text: 'Abbrechen' },
      type: 'warning',
    });
  }, []);

  // Handle delete callback
  const onDeleteCallback = useCallback(async (id: string) => {
    try {
      await trainingDetailApi.update(id, {
        deleted_at: new Date().toISOString(),
      });
      store.removeTrainingDetail(id);
      toast.success('Eintrag wurde erfolgreich gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  }, []);

  const onEditItem = (id: string) => {
    // Get record from store
    const record = store.getTrainingDetail(id);

    // Only render if record is found
    if (record) {
      openModal({
        view: (
          <TrainingDetailsFormModalView
            trainingDetail={record}
            onClose={closeModal}
          />
        ),
      });
    }
  };

  const onRestore = useCallback(async (id: string) => {
    try {
      const response = await trainingDetailApi.update(id, {
        archived_at: null,
      });
      queryClient.invalidateQueries(['training-details']);
      store.updateTrainingDetail(response.data);
      toast.success('Eintrag wiederhergestellt');
    } catch (error) {
      toast.error('Fehler bei der Wiederherstellung');
    }
  }, []);

  const applyFilters = (
    data: TTrainingDetail[],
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
        const status = item.archived_at ? 'Archiviert' : 'Aktiv';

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
  } = useTable(props.data, pageSize, applyFilters, filterState);

  const columns = useMemo(
    () =>
      getColumns({
        data: priceLists,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchive,
        onEditItem,
        onRestore,
        onDelete,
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
    'training-details-table-data'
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
    <div className={props.className}>
      <ControlledTable
        isLoading={isLoading || props.isLoading}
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
              Herunterladen {selectedRowKeys.length}
              {selectedRowKeys.length > 1 ? 'Dateien' : 'Datei'}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default TrainingDetailsTable;
