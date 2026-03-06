'use client';

import { useEffect, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import PriceListItemExportModal from './export-modal';
import { PiArrowLineUpBold } from 'react-icons/pi';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import RestoreConfirmationModal from '@/components/ui/restore-confirmation-modal';
import usePriceListStore, {
  TPriceListItem,
} from 'store/fs-manager/finsuite/price-list-store';
import PriceListItemFormModalView from '../modal/price-lists/create-edit-price-list-item';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import axios from 'axios';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import FilterElement from './filter-element';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const PriceListItemTable = ({ className }: { className?: string }) => {
  const store = usePriceListStore();
  // Use selectors to properly subscribe to state changes
  const listItems = usePriceListStore((state) => state.priceListItems);
  const isStoreLoading = usePriceListStore((state) => state.isLoading);
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('forms.tables.priceListItems');
  const tCommon = useTranslations('common');
  const { canUpdate, canDelete } = useEntityPermissions('invoices');
  const { showError } = useFeedbackModal();
  const { openModal: openStackedModal, closeModal: closeStackedModal } = useStackedModal();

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
      showError(tCommon('toast.errors.loadFailed'), {
        title: tCommon('error'),
      });
    }
  }, [priceListItems.error, tCommon, showError]);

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
        status: 'ARCHIVED',
      });
      store.updatePriceListItem(response.data);
      toast.success(tCommon('toast.success.archived'));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            error.message ||
            tCommon('toast.errors.archiveFailed'),
          { title: tCommon('error') }
        );
      } else {
        showError(tCommon('toast.errors.archiveFailed'), {
          title: tCommon('error'),
        });
      }
    }
  };

  const onRestoreItem = async (id: string) => {
    try {
      const response = await priceListItemApi.update(id, {
        archived_at: null,
        status: 'ACTIVE',
      });
      store.updatePriceListItem(response.data);
      toast.success(tCommon('toast.success.restored'));
    } catch (error) {
      if (axios.isAxiosError(error)) {
        showError(
          error.response?.data?.message ||
            error.message ||
            tCommon('toast.errors.restoreFailed'),
          { title: tCommon('error') }
        );
      } else {
        showError(tCommon('toast.errors.restoreFailed'), {
          title: tCommon('error'),
        });
      }
    }
  };

  const handleConfirmRestore = (id: string) => {
    openStackedModal(
      <RestoreConfirmationModal
        title={tCommon('dialogs.titles.restore')}
        description={tCommon('dialogs.confirmations.restoreWithId', { id })}
        itemName={`ID: ${id}`}
        onConfirm={async () => await onRestoreItem(id)}
        onClose={closeStackedModal}
      />,
      {
        size: 'md',
      }
    );
  };

  const handleConfirmDelete = (item: TPriceListItem) => {
    openModal({
      view: (
        <DeleteConfirmationModal
          title={tCommon('delete')}
          description={t('deleteItemConfirmation')}
          itemName={getLocalizedTrainingType(item?.entry_type?.name, tCommon)}
          onConfirm={async () => {
            try {
              await priceListItemApi.update(item.id, {
                deleted_at: new Date(),
              });
              handleDelete(item.id.toString());
              store.removePriceListItems([item.id]);
              toast.success(tCommon('toast.success.deleted'));
              closeModal();
            } catch (error) {
              if (axios.isAxiosError(error)) {
                showError(
                  error.response?.data?.message ||
                    error.message ||
                    tCommon('toast.errors.deleteFailed'),
                  { title: tCommon('error') }
                );
              } else {
                showError(tCommon('toast.errors.deleteFailed'), {
                  title: tCommon('error'),
                });
              }
            }
          }}
          onClose={closeModal}
        />
      ),
      size: 'md',
    });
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
        onDeleteItem: canDelete ? handleConfirmDelete : undefined,
        onRestoreItem: canUpdate ? handleConfirmRestore : undefined,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onArchiveItem,
      handleConfirmDelete,
      onEditItem,
      handleRowSelect,
      handleSelectAll,
      handleConfirmRestore,
      canUpdate,
      canDelete,
    ]
  );
  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  const handleExport = () => {
    const selectedItems = listItems.filter((item) =>
      selectedRowKeys.includes(item.id.toString())
    );
    openStackedModal(
      <PriceListItemExportModal items={selectedItems} onClose={closeStackedModal} />,
      { size: 'xl' }
    );
  };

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
              ids.forEach((id) => handleDelete(id));
            }}
          >
            <Button variant="outline" size="sm" onClick={handleExport}>
              <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
              {tCommon('priceListItemExport.button')}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default PriceListItemTable;
