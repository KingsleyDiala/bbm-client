'use client';

import { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import toast from 'react-hot-toast';

import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import { useQueryClient } from 'react-query';
import useTrainingDetailsStore from 'store/fs-manager/finsuite/training-details-stroe';
import { TTrainingDetail } from '@/data/api/helper/fahrschule/finSuite/training-details';

const TrainingDetailsTable = (props: {
  className?: string;
  data: TTrainingDetail[];
  isLoading?: boolean;
}) => {
  const router = useRouter();
  const store = useTrainingDetailsStore();
  const [pageSize, setPageSize] = useState(20);
  const priceLists = store.trainingDetails;
  const queryClient = useQueryClient();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onArchive = useCallback(async (id: number) => {
    try {
      const response = await priceListApi.update(id, {
        archived_at: new Date(),
      });
      queryClient.invalidateQueries(['training-details']);
      // @ts-ignore
      store.updateTrainingDetail(response.data);
      toast.success('Preislist archiviert');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
      console.error(error);
    }
  }, []);
  const onEditItem = (id: number) => {
    router.push(routes.fsManager.finSuite.priceList.update(id.toString()));
  };

  const onRestore = useCallback(async (id: number) => {
    try {
      const response = await priceListApi.update(id, {
        archived_at: null,
      });
      queryClient.invalidateQueries(['training-details']);
      // @ts-ignore
      store.updateTrainingDetail(response.data);
      toast.success('Preislist wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
      console.error(error);
    }
  }, []);

  const applyFilters = (
    data: TTrainingDetail[],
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

      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = Object.values(item).some(
          (value) =>
            value && String(value).toLowerCase().includes(searchTermLower)
        );
        if (!itemMatchesSearch) return false;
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
  } = useTable(props.data, pageSize, applyFilters);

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
  const { visibleColumns } = useColumn(columns);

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
        scroll={{ x: minWidth, y: 600 }}
        // @ts-ignore
        columns={visibleColumns}
        variant="modern"
        rowKey={(record) => record.id}
        className="w-full text-sm"
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              ids.forEach((id) => onArchive(Number.parseInt(id)));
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
