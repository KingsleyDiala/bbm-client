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
import usePriceListStore, {
  TPriceList,
} from 'store/fs-manager/finsuite/price-list-store';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import { useCustomModal as useModal } from '../../../modal-views/use-custom-modal';
import PriceListItemFormModalView from '../../modal/price-lists/create-edit-price-list-item';
import { useQuery, useQueryClient } from 'react-query';
import { useTheme } from 'next-themes';
import PriceListFormModalView from '../../modal/price-lists/create-edit-price-list';

const PriceListTable = ({ className }: { className?: string }) => {
  const store = usePriceListStore();
  const [pageSize, setPageSize] = useState(100);
  const priceLists = store.priceLists;
  const { openModal, closeModal } = useModal();
  const queryClient = useQueryClient();
  const theme = useTheme();

  // Fetch priceList
  const priceListsQuery = useQuery('price-lists', priceListApi.getAll, {
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => store.setPriceLists(data.data),
    onError: () => toast.error(`Daten konnten nicht geladen werden`),
  });

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onArchive = useCallback(async (id: string) => {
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

  const onEditItem = (item: TPriceList) => {
    openModal({
      view: <PriceListFormModalView priceList={item} onClose={closeModal} />,
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    });
  };

  const onRestore = useCallback(async (id: string) => {
    try {
      const response = await priceListApi.update(id, {
        archived_at: null,
      });
      queryClient.invalidateQueries(['price-list-items']);
      store.updatePriceList(response.data);
      toast.success('Preislist wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Löschen der Prüfung');
    }
  }, []);

  const onAddItem = (id: string) => {
    openModal({
      view: (
        <PriceListItemFormModalView
          priceListId={id}
          onClose={() => closeModal()}
        />
      ),
      size: '3xl',
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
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

  const minWidth = visibleColumns.reduce((acc, col) => acc + col.width || 0, 0);

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading || priceListsQuery.isLoading}
        data={tableData}
        scroll={{ x: minWidth, y: 400 }}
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

export default PriceListTable;
