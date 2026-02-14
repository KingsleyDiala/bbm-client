'use client';

import React, { useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
// import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
// import { exportToCSV } from '@/utils/export-to-csv';
import { useMutation } from '@tanstack/react-query';
import { TTuv, tuvsData } from '@/data/api/helper/fahrschule/tuv';
import toast from 'react-hot-toast';
import useTuvStore from 'store/fs-manager/master-data/tuv-store';
import CreateUpdateTuvModalView from '../modal/tuvs/create-update-tuv';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const TuvTable = ({
  className,
  data = [],
  isDataLoading,
}: {
  className?: string;
  data: any[];
  isDataLoading: boolean;
}) => {
  const { openModal, closeModal } = useStackedModal();
  const store = useTuvStore();
  const [pageSize, setPageSize] = useState(10);
  const { canUpdate, canDelete } = useEntityPermissions('tuvs');
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();
  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Use to make api post request to delete Tuv
  const mutate = useMutation({
    mutationFn: tuvsData.delete,
    onSuccess: (data) => {
      store.removeTuv(data?.data?.records);
      handleDelete(data?.data?.records);
      toast.success(
        <div>
          <b>{t('tuv.success.deleted')}</b>
        </div>
      );
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('tuv.errors.deleteFailed'),
        { title: t('error') }
      );
    },
  });

  // Refactored delete logic to use confirmation modal
  const onDeleteItem = (id: string | string[]) => {
    const itemName = typeof id === 'string' ? id : `${id.length} ${t('tuvs')}`;

    openModal(
      <DeleteConfirmationModal
        title={t('modals.confirmations.deleteTitle')}
        description={
          Array.isArray(id)
            ? t('modals.confirmations.deleteTuvMultiple', { count: id.length })
            : t('modals.confirmations.deleteTuv')
        }
        itemName={itemName}
        onConfirm={async () => {
          if (typeof id === 'string') {
            await mutate.mutateAsync([id]);
          } else {
            await mutate.mutateAsync(id);
          }
          closeModal();
        }}
        onClose={closeModal}
      />,
      {
        size: 'md',
        isDismissible: true,
        isOpen: true,
      }
    );
  };
  const onEditItem = React.useCallback(
    (item: TTuv) => {
      openModal(<CreateUpdateTuvModalView onClose={closeModal} tuv={item} />, {
        className: 'max-w-[800px]',
      });
    },
    [store.tuvs]
  );

  // Filter function
  const applyFilters = (data: TTuv[], _: FilterState, searchTerm: string) => {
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
    handleDelete,
  } = useTable(data, pageSize, applyFilters);

  const columns = useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onChecked: handleRowSelect,
        handleSelectAll,
        // Permission-protected actions: only pass handlers if user has permission
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onEditItem: canUpdate ? onEditItem : undefined,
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
      canUpdate,
      canDelete,
    ]
  );
  const { visibleColumns } = useColumn(columns);

  // const selectedData = data.filter((item) => selectedRowKeys.includes(item.id));
  // function handleExportData() {
  //   exportToCSV(
  //     selectedData,
  //     'Id,Name,Address,IsActive,Postcode, City, Country',
  //     `Tuv_${selectedData.length}`
  //   );
  // }

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <div className={className}>
      <ControlledTable
        scroll={{ x: columnMinWidth }}
        isLoading={isLoading || isDataLoading}
        data={tableData}
        // @ts-expect-error - ControlledTable columns type mismatch with rc-table ColumnType generic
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
              onDeleteItem(ids);
            }}
          >
            {/* <Button
              size="sm"
              onClick={() => handleExportData()}
              className="dark:bg-gray-300 dark:text-gray-800"
            >
              Download {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? 'Files' : 'File'}
            </Button> */}
          </TableFooter>
        }
      />
    </div>
  );
};

export default TuvTable;
