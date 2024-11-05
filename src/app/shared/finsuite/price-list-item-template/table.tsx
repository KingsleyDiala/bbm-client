'use client';

import { useMemo, useState } from 'react';
import { getColumns } from './columns';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { exportToCSV } from '@/utils/export-to-csv';
import { useMutation } from 'react-query';
import { classesData } from '@/data/api/helper/fahrschule/class';
import toast from 'react-hot-toast';
import { Text } from 'rizzui';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import PriceListItemFormModalView from '../modal/price-lists/create-edit-price-list-item';

const ClassTable = ({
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

  // Use to make api post request to delete class
  const mutate = useMutation(classesData.delete, {
    onSuccess: (data) => {
      store.removePriceListItems(data?.data?.records);
      // call handleDelete function to remove deleted class from table
      handleDelete(data?.data?.records);
      toast.success(
        <div>
          <b>Artikel erfolgreich gelöscht</b>
        </div>
      );
    },
    onError: (error: any) => {
      console.log('error:', error);
      toast.error(
        <Text as="b" className="font-semibold">
          {error?.message}
        </Text>
      );
    },
  });

  const onDeleteItem = (id: string | string[]) => {
    mutate.mutateAsync(id);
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
        onDeleteItem,
        onEditItem,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      handleRowSelect,
      handleSelectAll,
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
              onDeleteItem(ids);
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

export default ClassTable;
