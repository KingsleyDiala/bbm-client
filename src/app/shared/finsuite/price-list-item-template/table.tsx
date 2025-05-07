'use client';

import { useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import usePriceListStore, {
  TPriceListItem,
} from 'store/fs-manager/finsuite/price-list-store';
import PriceListItemFormModalView from '../modal/price-lists/create-edit-price-list-item';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import axios from 'axios';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import FilterElement from './filter-element';
import { useQuery } from 'react-query';
import { useTheme } from 'next-themes';

const PriceListItemTable = ({ className }: { className?: string }) => {
  const store = usePriceListStore();
  const [pageSize, setPageSize] = useState(15);
  const listItems = store.priceListItems;
  const theme = useTheme();

  const priceListItems = useQuery('price-list-items', {
    queryFn: () => priceListItemApi.getAll(),
    // Retry failed requests up to 3 times with exponential delay
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000), // max delay 30s

    // Refetch every minute seconds to keep data fresh while focused
    refetchInterval: 2 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,

    // Callbacks for success, error, and settled states
    onSuccess: (data) => store.setPriceListItems(data.data),
    onError: () => {
      toast.error(`Daten konnten nicht geladen werden.`);
    },
  });

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const filterState: IFilterState = {
    status: { type: 'string', value: '' },
    showArchived: { type: 'boolean', value: false },
    priceList: { type: 'string', value: '' },
    classes: { type: 'string', value: '' },
  };

  const { openModal, closeModal } = useCustomModal();

  const onArchiveItem = async (id: string) => {
    try {
      const response = await priceListItemApi.update(id, {
        archived_at: new Date(),
        status: 'Archiviert',
      });
      store.updatePriceListItem(response.data);
      toast.success('Artikel erfolgreich archiviert');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            'Fehler bei der Archivierung des Artikels'
        );
      } else {
        toast.error('Fehler bei der Archivierung des Artikels');
      }
    }
  };

  const onRestoreItem = async (id: string) => {
    try {
      const response = await priceListItemApi.update(id, {
        archived_at: null,
        status: 'Aktiv',
      });
      store.updatePriceListItem(response.data);
      toast.success('Artikel erfolgreich wiederhergestellt');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            'Fehler bei der Wiederherstellung des Artikels'
        );
      } else {
        toast.error('Fehler bei der Wiederherstellung des Artikels');
      }
    }
  };

  const onDeleteItem = async (id: string) => {
    try {
      await priceListItemApi.update(id, {
        deleted_at: new Date(),
      });
      handleDelete(id.toString());
      store.removePriceListItems([id]);
      toast.success('Artikel erfolgreich gelöscht');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            'Fehler bei der Löschung des Artikels'
        );
      } else {
        toast.error('Fehler bei der Löschung des Artikels');
      }
    }
  };

  const onEditItem = (id: string) => {
    const selectedItem = store.getPriceListItemById(id);
    openModal({
      view: (
        <PriceListItemFormModalView
          item={selectedItem}
          priceListId={selectedItem?.price_list_id}
          onClose={() => closeModal()}
        />
      ),
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      size: '3xl',
    });
  };

  const applyFilters = (
    data: TPriceListItem[],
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

      // Filter by price list ID
      if (filters.priceList?.value) {
        if (item.price_list_id.toString() !== filters.priceList.value)
          return false;
      }

      // Filter by class ID
      if (filters.classes?.value) {
        if (item.class.id.toString() !== filters.classes.value) return false;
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
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    handleSearch,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    isFiltered,
    filters,
    updateFilter,
    handleReset,
    searchTerm,
  } = useTable(listItems, pageSize, applyFilters, filterState);

  const columns = useMemo(
    () =>
      getColumns({
        data: listItems,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem,
        onEditItem,
        onDeleteItem,
        onRestoreItem,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onArchiveItem,
      onDeleteItem,
      onEditItem,
      handleRowSelect,
      handleSelectAll,
      onRestoreItem,
    ]
  );
  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const selectedData = listItems.filter((item) =>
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

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <div className={className}>
      <ControlledTable
        showSearch
        isLoading={isLoading || priceListItems.isLoading}
        data={tableData}
        scroll={{ x: columnMinWidth, y: 600 }}
        // @ts-ignore
        columns={visibleColumns}
        showLoadingText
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
              ids.forEach((id) => onDeleteItem(id));
            }}
          >
            <Button
              size="sm"
              onClick={() => handleExportData()}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              Herunterladen {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? 'Dateien' : 'Datei'}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default PriceListItemTable;
