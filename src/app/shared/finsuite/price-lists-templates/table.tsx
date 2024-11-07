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
import usePriceListStore, {
  TPriceList,
} from 'store/fs-manager/finsuite/price-list-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import { useCustomModal as useModal } from '../../modal-views/use-custom-modal';
import PriceListItemFormModalView from '../modal/price-lists/create-edit-price-list-item';
import { useQueryClient } from 'react-query';

const PriceListTable = ({ className }: { className?: string; data: any[] }) => {
  const router = useRouter();
  const store = usePriceListStore();
  const [pageSize, setPageSize] = useState(100);
  const priceLists = store.priceLists;
  const { openModal, closeModal } = useModal();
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
      queryClient.invalidateQueries(['price-list-items']);
      store.updatePriceList(response.data);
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
      queryClient.invalidateQueries(['price-list-items']);
      store.updatePriceList(response.data);
      toast.success('Preislist wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
      console.error(error);
    }
  }, []);

  const onAddItem = (id: number) => {
    openModal({
      view: (
        <PriceListItemFormModalView
          priceListId={id}
          onClose={() => closeModal()}
        />
      ),
      size: '3xl',
    });
  };

  const applyFilters = (
    data: TPriceList[],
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
  } = useTable(priceLists, pageSize, applyFilters);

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
        onAddItem,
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

  if (store.isLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading}
        data={tableData}
        scroll={{ x: 500, y: 400 }}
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

export default PriceListTable;
