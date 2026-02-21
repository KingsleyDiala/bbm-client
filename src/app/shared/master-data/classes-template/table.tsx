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
import { TClass } from '@/data/api/helper/fahrschule/class';
import toast from 'react-hot-toast';
import useClassStore from 'store/fs-manager/master-data/class-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import CreateUpdateClassModalView from '../modal/classes/create-update-classes';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

const ClassTable = ({
  className,
  data = [],
  loading,
}: {
  className?: string;
  data: any[];
  loading?: boolean;
}) => {
  const { openModal, closeModal } = useStackedModal();
  const store = useClassStore();
  const [pageSize, setPageSize] = useState(10);
  const { canUpdate, canDelete } = useEntityPermissions('classes');
  const { showError } = useFeedbackModal();
  const t = useTranslations('common');
  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Use to make api post request to delete class
  const mutate = useMutation({ mutationFn: classApi.deleteClass });

  const onDeleteItem = async (id: string | string[]) => {
    const itemName = typeof id === 'string' ? id : `${id.length} Klassen`;

    openModal(
      <DeleteConfirmationModal
        title="Klasse löschen"
        description="Bist du sicher, dass du diese Klasse löschen möchtest? Diese Aktion kann nicht rückgängig gemacht werden."
        itemName={itemName}
        onConfirm={async () => {
          try {
            if (typeof id === 'string') {
              await mutate.mutateAsync([id]);
              store.removeClass([id]);
            } else {
              await mutate.mutateAsync(id);
              store.removeClass(id);
            }
            // call handleDelete function to remove deleted class from table
            handleDelete(id);
            toast.success(<b>Klasse erfolgreich gelöscht</b>);
            closeModal();
          } catch (error: any) {
            showError(
              error?.response?.data?.message ||
                error?.message ||
                'Fehler beim Löschen der Klasse! Versuch es noch einmal.',
              { title: t('error') }
            );
          }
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
    (item: TClass) => {
      openModal(
        <CreateUpdateClassModalView class={item} onClose={closeModal} />,
        {
          className: 'max-w-[600px]',
        }
      );
    },
    [store.classes]
  );

  // Filter function
  const applyFilters = (data: TClass[], _: FilterState, searchTerm: string) => {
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

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  // const selectedData = data.filter((item) => selectedRowKeys.includes(item.id));
  // function handleExportData() {
  //   exportToCSV(
  //     selectedData,
  //     'Id,Name, Category,Description,IsActive',
  //     `Filialen_${selectedData.length}`
  //   );
  // }

  if (store.isClassLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading || loading}
        data={tableData}
        scroll={{ x: columnMinWidth, y: 600 }}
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

export default ClassTable;
