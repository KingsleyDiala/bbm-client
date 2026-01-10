'use client';

import { useEffect, useMemo, useState } from 'react';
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
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';

const PriceListItemTable = ({ className }: { className?: string }) => {
  const store = usePriceListStore();
  // Use selectors to properly subscribe to state changes
  const listItems = usePriceListStore((state) => state.priceListItems);
  const isStoreLoading = usePriceListStore((state) => state.isLoading);
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('forms.tables.priceListItems');
  const tCommon = useTranslations('common');
  const { canUpdate, canDelete } = useEntityPermissions('invoices');

  const priceListItems = useQuery({
    queryKey: [QUERY_KEYS.PRICE_LIST_ITEMS],
    queryFn: () => priceListItemApi.getAll(),
  });

  // Handle success (v5 pattern)
  useEffect(() => {
    if (priceListItems.data) {
      store.setPriceListItems(priceListItems.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceListItems.data]);

  // Handle error (v5 pattern)
  useEffect(() => {
    if (priceListItems.error) {
      toast.error(tCommon('toast.errors.loadFailed'));
    }
  }, [priceListItems.error, tCommon]);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const filterState: IFilterState = {
    status: { type: 'string', value: '' },
    showArchived: { type: 'boolean', value: false },
    priceList: { type: 'array', value: [] },
    classes: { type: 'array', value: [] },
  };

  const { openModal, closeModal } = useCustomModal();

  const onArchiveItem = async (id: string) => {
    try {
      const response = await priceListItemApi.update(id, {
        archived_at: new Date(),
        status: 'Archiviert',
      });
      store.updatePriceListItem(response.data);
      toast.success(tCommon('toast.success.archived'));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            tCommon('toast.errors.archiveFailed')
        );
      } else {
        toast.error(tCommon('toast.errors.archiveFailed'));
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
      toast.success(tCommon('toast.success.restored'));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            tCommon('toast.errors.restoreFailed')
        );
      } else {
        toast.error(tCommon('toast.errors.restoreFailed'));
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
      toast.success(tCommon('toast.success.deleted'));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data?.msg ||
            tCommon('toast.errors.deleteFailed')
        );
      } else {
        toast.error(tCommon('toast.errors.deleteFailed'));
      }
    }
  };

  const onEditItem = (item: TPriceListItem) => {
    openModal({
      view: (
        <PriceListItemFormModalView
          item={item}
          priceListId={item?.price_list_id}
          onClose={() => closeModal()}
        />
      ),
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

      // Filter by price list ID (supports multiple selection)
      if (filters.priceList?.value) {
        const priceListFilter = Array.isArray(filters.priceList.value)
          ? filters.priceList.value
          : [filters.priceList.value];

        if (
          priceListFilter.length > 0 &&
          !priceListFilter.includes(item.price_list_id.toString())
        ) {
          return false;
        }
      }

      // Filter by class ID (supports multiple selection)
      if (filters.classes?.value) {
        const classFilter = Array.isArray(filters.classes.value)
          ? filters.classes.value
          : [filters.classes.value];

        if (
          classFilter.length > 0 &&
          !classFilter.includes(item.class.id.toString())
        ) {
          return false;
        }
      }

      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch = [
          item.description,
          item.class.name,
          item.entry_type.name,
          item.entry_type.description,
          item.status,
          item.main_class_price.toString(),
          item.additional_class_price.toString(),
          item.upgrade_price.toString(),
        ].some(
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
        t,
        tCommon,
        // Permission-protected actions: only pass handlers if user has permission
        onArchiveItem: canUpdate ? onArchiveItem : undefined,
        onEditItem: canUpdate ? onEditItem : undefined,
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onRestoreItem: canUpdate ? onRestoreItem : undefined,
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
      canUpdate,
      canDelete,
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

  if (isStoreLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    300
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
              disabled
              size="sm"
              onClick={() => handleExportData()}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1
                ? tCommon('table.files' as any)
                : tCommon('table.file' as any)}{' '}
              {tCommon('table.download' as any)}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default PriceListItemTable;
