'use client';

import { useMemo, useState } from 'react';
import { getColumns } from './columns';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import PriceListItemFormModalView from '../modal/price-lists/create-edit-price-list-item';
import priceListItemApi from '@/data/api/fs-manager/finSuite/price-list-items-api';
import axios from 'axios';

const PriceListItemTable = ({
  className,
  data = [],
}: {
  className?: string;
  data: any[];
}) => {
  const store = usePriceListStore();
  const [pageSize, setPageSize] = useState(10);
  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const { openModal, closeModal } = useCustomModal();

  const onArchiveItem = async (id: number) => {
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

  const onRestoreItem = async (id: number) => {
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

  const onDeleteItem = async (id: number) => {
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

  const onEditItem = (id: number) => {
    const selectedItem = store.getPriceListItemById(id);
    openModal({
      view: (
        <PriceListItemFormModalView
          item={selectedItem}
          priceListId={selectedItem?.price_list_id}
          onClose={() => closeModal()}
        />
      ),
      size: '3xl',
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
    handleDelete,
  } = useTable(data, pageSize);

  const columns = useMemo(
    () =>
      getColumns({
        data,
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
  const { visibleColumns } = useColumn(columns);

  const selectedData = data.filter((item) => selectedRowKeys.includes(item.id));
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
        showSearch
        isLoading={isLoading}
        data={tableData}
        scroll={{ x: 500, y: 600 }}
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
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              ids.forEach((id) => onDeleteItem(Number.parseInt(id)));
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
