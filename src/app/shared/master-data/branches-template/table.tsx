'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
// import { Button } from '@/components/ui/button';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
// import { exportToCSV } from '@/utils/export-to-csv';
import { useMutation } from '@tanstack/react-query';
import { branchesData, TBranch } from '@/data/api/helper/fahrschule/branch';
import toast from 'react-hot-toast';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import CreateUpdateBranchForm from '../modal/branches/create-update-branch';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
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
  const store = useBranchStore();
  const [pageSize, setPageSize] = useState(10);
  const { canUpdate, canDelete } = useEntityPermissions('branches');
  const t = useTranslations('common');
  const tForms = useTranslations('forms');
  const { showError } = useFeedbackModal();

  const { openModal, closeModal } = useStackedModal();

  // Use to make api post request to delete branch
  const mutate = useMutation({
    mutationFn: branchesData.delete,
    onSuccess: (data) => {
      store.removeBranch(data?.data?.records);
      // call handleDelete function to remove deleted branch from table
      handleDelete(data?.data?.records);
      toast.success(
        <div>
          <b>{tForms('branches.delete.success')}</b>
        </div>
      );
    },
    onError: (error: any) => {
      console.log('error:', error);
      showError(
        error?.response?.data?.message ||
          error?.message ||
          tForms('branches.delete.error'),
        { title: tForms('error') }
      );
    },
  });

  const onDeleteItem = useCallback(
    (id: string | string[]) => {
      const itemName =
        typeof id === 'string' ? id : `${id.length} ${t('branches')}`;

      openModal(
        <DeleteConfirmationModal
          title={tForms('branches.delete.title')}
          description={tForms('branches.delete.description')}
          itemName={itemName}
          onConfirm={async () => {
            try {
              await mutate.mutateAsync(id);
              typeof id === 'string'
                ? store.removeBranch([id])
                : store.removeBranch(id);
              toast.success(tForms('branches.delete.success'));
              closeModal();
            } catch (error) {
              showError(tForms('branches.delete.error'), {
                title: tForms('error'),
              });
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
    },
    [openModal, closeModal, mutate, store, t, tForms, showError]
  );

  const onEditItem = useCallback(
    (branch: TBranch) => {
      openModal(
        <CreateUpdateBranchForm branch={branch} onClose={closeModal} />,
        {
          className: 'max-w-[700px]',
          noPadding: false,
        }
      );
    },
    [openModal, closeModal]
  );

  // Filter function
  const applyFilters = (
    data: TBranch[],
    _: FilterState,
    searchTerm: string
  ) => {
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

  const onHeaderCellClick = useCallback(
    (value: string) => ({
      onClick: () => {
        handleSort(value);
      },
    }),
    [handleSort]
  );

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
        t,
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
      t,
    ]
  );
  const { visibleColumns } = useColumn(columns);

  // const selectedData = data.filter((item) => selectedRowKeys.includes(item.id));
  // function handleExportData() {
  //   exportToCSV(
  //     selectedData,
  //     'Id,Name,Address,IsActive,Postcode, City, Country',
  //     `Filialen_${selectedData.length}`
  //   );
  // }

  if (store.isBranchLoading) {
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
        scroll={{ x: columnMinWidth }}
        isLoading={isLoading || isDataLoading}
        data={tableData}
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
