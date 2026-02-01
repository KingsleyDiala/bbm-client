'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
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
import PriceListItemFormModalView from '../../modal/price-lists/create-edit-price-list-item';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PriceListFormModalView from '../../modal/price-lists/create-edit-price-list';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface PriceListTableProps {
  className?: string;
  canEditItem?: boolean;
  canAddItem?: boolean;
  canArchiveItem?: boolean;
}

const PriceListTable = ({
  className,
  canEditItem = true,
  canAddItem = true,
  canArchiveItem = true,
}: PriceListTableProps) => {
  const store = usePriceListStore();
  // Use selectors to properly subscribe to state changes
  const priceLists = usePriceListStore((state) => state.priceLists);
  const t = useTranslations('forms.tables.priceLists');
  const tCommon = useTranslations('common');
  const [pageSize, setPageSize] = useState(100);
  const { openModal, closeModal } = useStackedModal();
  const queryClient = useQueryClient();
  const showConfirmationModal = useConfirmationModal();
  const { showError } = useFeedbackModal();

  // Fetch priceList
  const priceListsQuery = useQuery({
    queryKey: [QUERY_KEYS.PRICE_LISTS],
    queryFn: priceListApi.getAll,
  });

  // Sync query data to store (v5 pattern)
  useEffect(() => {
    if (priceListsQuery.data) {
      store.setPriceLists(priceListsQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceListsQuery.data]);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onArchive = useCallback(async (id: string) => {
    showConfirmationModal({
      title: 'Archivieren',
      description: 'Möchtest du diese Preisliste wirklich archivieren?',
      confirmLabel: 'Archivieren',
      confirmColor: 'warning',
      onConfirm: async () => {
        try {
          const response = await priceListApi.update(id, {
            archived_at: new Date(),
          });
          queryClient.invalidateQueries({ queryKey: ['price-list-items'] });
          store.updatePriceList(response.data);
          toast.success('Preisliste archiviert');
        } catch (error) {
          showError('Fehler beim Archivieren der Preisliste', {
            title: 'Fehler',
          });
        }
      },
    });
  }, []);

  const onEditItem = (item: TPriceList) => {
    openModal(<PriceListFormModalView priceList={item} onClose={closeModal} />);
  };

  const onRestore = useCallback(async (id: string) => {
    showConfirmationModal({
      title: 'Wiederherstellen',
      description: 'Möchtest du diese Preisliste wirklich wiederherstellen?',
      confirmLabel: 'Wiederherstellen',
      confirmColor: 'primary',
      onConfirm: async () => {
        try {
          const response = await priceListApi.update(id, {
            archived_at: null,
          });
          queryClient.invalidateQueries({ queryKey: ['price-list-items'] });
          store.updatePriceList(response.data);
          toast.success('Preisliste wiederhergestellt');
        } catch (error) {
          showError('Fehler beim Wiederherstellen der Preisliste', {
            title: 'Fehler',
          });
        }
      },
    });
  }, []);

  const onAddItem = (id: string) => {
    openModal(
      <PriceListItemFormModalView
        priceListId={id}
        onClose={() => closeModal()}
      />,
      {
        size: '3xl',
      }
    );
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
        onArchive: canArchiveItem ? onArchive : undefined,
        onEditItem: canEditItem ? onEditItem : undefined,
        onRestore: canArchiveItem ? onRestore : undefined,
        onAddItem: canAddItem ? onAddItem : undefined,
        t,
        tCommon,
        canEditItem,
        canAddItem,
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
      canEditItem,
      canAddItem,
      canArchiveItem,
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
          <TableFooter checkedItems={selectedRowKeys}>
            <Button
              size="sm"
              disabled
              onClick={() => handleExportData()}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? ' Dateien' : ' Datei'} herunterladen
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
};

export default PriceListTable;
