'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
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

  // Use to make api request to delete a single branch
  const mutate = useMutation({
    mutationFn: (id: string) => branchesData.delete(id),
    onSuccess: (_data, id) => {
      store.removeBranch([id]);
      handleDelete([id]);
      toast.success(tForms('branches.delete.success'));
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          tForms('branches.delete.error'),
        { title: tForms('error') }
      );
    },
  });

  const onDeleteItem = useCallback(
    async (id: string) => {
      try {
        const response = await branchesData.getDependencies(id);
        const deps = response.data.data;

        // Build a warning description with dependency counts
        const lines: string[] = [];
        if (deps.students > 0) lines.push(`${deps.students} ${t('students')}`);
        if (deps.instructors > 0) lines.push(`${deps.instructors} ${t('instructors')}`);
        if (deps.vehicles > 0) lines.push(`${deps.vehicles} ${t('vehicles')}`);
        if (deps.theory_courses > 0) lines.push(`${deps.theory_courses} ${tForms('branches.deps.theoryCourses')}`);
        if (deps.kompaktkurse > 0) lines.push(`${deps.kompaktkurse} ${tForms('branches.deps.kompaktkurse')}`);
        if (deps.training_courses > 0) lines.push(`${deps.training_courses} ${tForms('branches.deps.trainingCourses')}`);
        if (deps.contacts > 0) lines.push(`${deps.contacts} ${tForms('branches.deps.contacts')}`);

        const description = lines.length > 0
          ? `${tForms('branches.delete.hasRecords')}: ${lines.join(', ')}. ${tForms('branches.delete.confirmAnyway')}`
          : tForms('branches.delete.description');

        openModal(
          <DeleteConfirmationModal
            title={tForms('branches.delete.title')}
            description={description}
            itemName={deps.branch_name}
            onConfirm={async () => {
              try {
                await mutate.mutateAsync(id);
                closeModal();
              } catch {
                // error handled by mutation onError
              }
            }}
            onClose={closeModal}
          />,
          { size: 'md', isOpen: true }
        );
      } catch {
        showError(tForms('branches.delete.error'), { title: tForms('error') });
      }
    },
    [openModal, closeModal, mutate, t, tForms, showError]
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
        onHeaderCellClick,
        onDeleteItem: canDelete ? onDeleteItem : undefined,
        onEditItem: canUpdate ? onEditItem : undefined,
        t,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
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

  return (
    <div className={className}>
      <ControlledTable
        scroll={{ x: 900 }}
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
      />
    </div>
  );
};

export default TuvTable;
