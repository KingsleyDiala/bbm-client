'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { getColumns } from './columns';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import TableFooter from '@/app/shared/table-footer';
import ControlledTable from '@/components/controlled-table';
import { useMutation } from '@tanstack/react-query';
import { TCreditRule } from '@/data/api/helper/fahrschule/credit-rule';
import { TClass } from '@/data/api/helper/fahrschule/class';
import toast from 'react-hot-toast';
import useCreditRuleStore from 'store/fs-manager/master-data/credit-rule-store';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import creditRuleApi from '@/data/api/fs-manager/stammdaten/credit-rule-api';
import CreateUpdateCreditRuleModalView from '../modal/credit-rules/create-update-credit-rule';
import DeleteConfirmationModal from '@/components/ui/delete-confirmation-modal';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { useEntityPermissions } from '@/hooks/use-entity-permissions';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const FilterElement = dynamic(() => import('./filter-element'), { ssr: false });

// Initial filter state
const initialFilterState: FilterState = {
  training_type: { type: 'string', value: '' },
  credit_type: { type: 'string', value: '' },
  is_active: { type: 'string', value: '' },
  source_class_id: { type: 'array', value: [] },
  target_class_id: { type: 'array', value: [] },
};

interface CreditRulesTableProps {
  className?: string;
  data: TCreditRule[];
  classes: TClass[];
  loading?: boolean;
}

const CreditRulesTable = ({
  className,
  data = [],
  classes = [],
  loading,
}: CreditRulesTableProps) => {
  const { openModal, closeModal } = useStackedModal();
  const store = useCreditRuleStore();
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');
  const [pageSize, setPageSize] = useState(10);
  const { canUpdate, canDelete } = useEntityPermissions('creditRules');
  const { showError } = useFeedbackModal();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Mutations for deleting credit rules
  const deleteMutation = useMutation({
    mutationFn: creditRuleApi.deleteCreditRule,
  });
  const deleteManyMutation = useMutation({
    mutationFn: creditRuleApi.deleteManyCreditRules,
  });

  const onDeleteItem = async (id: string | string[]) => {
    const itemName =
      typeof id === 'string' ? id : `${id.length} ${t('creditRules.items')}`;

    openModal(
      <DeleteConfirmationModal
        title={t('creditRules.delete.title')}
        description={t('creditRules.delete.description')}
        itemName={itemName}
        onConfirm={async () => {
          try {
            if (typeof id === 'string') {
              await deleteMutation.mutateAsync(id);
              store.removeCreditRule([id]);
            } else {
              await deleteManyMutation.mutateAsync(id);
              store.removeCreditRule(id);
            }
            handleDelete(id);
            toast.success(<b>{t('creditRules.delete.success')}</b>);
            closeModal();
          } catch (error: any) {
            // Prioritize backend error message
            const errorMessage =
              error?.response?.data?.message || t('creditRules.delete.error');
            showError(errorMessage, { title: tCommon('error') });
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
    (item: TCreditRule) => {
      openModal(
        <CreateUpdateCreditRuleModalView
          creditRule={item}
          classes={classes}
          onClose={closeModal}
        />,
        {
          className: 'max-w-[600px]',
        }
      );
    },
    [classes, closeModal, openModal]
  );

  // Filter function
  const applyFilters = (
    data: TCreditRule[],
    filters: FilterState,
    searchTerm: string
  ) => {
    // Ensure data is an array
    const safeData = Array.isArray(data) ? data : [];
    return safeData.filter((item) => {
      // Filter by training type
      const trainingTypeFilter = filters['training_type']?.value;
      if (trainingTypeFilter && item.training_type !== trainingTypeFilter) {
        return false;
      }

      // Filter by credit type
      const creditTypeFilter = filters['credit_type']?.value;
      if (creditTypeFilter && item.credit_type !== creditTypeFilter) {
        return false;
      }

      // Filter by status (active/inactive)
      const statusFilter = filters['is_active']?.value;
      if (statusFilter) {
        const isActive = statusFilter === 'active';
        if (item.is_active !== isActive) {
          return false;
        }
      }

      // Filter by source class (array of class IDs)
      const sourceClassFilter = filters['source_class_id']?.value as string[];
      if (
        sourceClassFilter &&
        sourceClassFilter.length > 0 &&
        !sourceClassFilter.includes(item.source_class_id)
      ) {
        return false;
      }

      // Filter by target class (array of class IDs)
      const targetClassFilter = filters['target_class_id']?.value as string[];
      if (
        targetClassFilter &&
        targetClassFilter.length > 0 &&
        !targetClassFilter.includes(item.target_class_id)
      ) {
        return false;
      }

      // Search term filter
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        // Search by class names
        const sourceClassName =
          item.source_class_name ||
          classes.find((c) => c.id === item.source_class_id)?.name ||
          '';
        const targetClassName =
          item.target_class_name ||
          classes.find((c) => c.id === item.target_class_id)?.name ||
          '';
        const creditType = item.credit_type.toLowerCase();

        if (
          !sourceClassName.toLowerCase().includes(searchTermLower) &&
          !targetClassName.toLowerCase().includes(searchTermLower) &&
          !creditType.includes(searchTermLower)
        ) {
          return false;
        }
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
    searchTerm,
    handleSearch,
    filters,
    updateFilter,
    isFiltered,
    handleReset,
  } = useTable(data, pageSize, applyFilters, initialFilterState);

  const columns = useMemo(
    () =>
      getColumns({
        data,
        classes,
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
      classes,
      t,
      canUpdate,
      canDelete,
    ]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  if (store.isCreditRuleLoading) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const columnMinWidth = visibleColumns.reduce(
    (acc, col: any) => acc + (col.width || 100),
    0
  );

  return (
    <div className={className}>
      <ControlledTable
        isLoading={isLoading || loading}
        data={tableData}
        scroll={{ x: Math.max(columnMinWidth, 900), y: 600 }}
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
            classes={classes}
          />
        }
        tableFooter={<TableFooter checkedItems={selectedRowKeys}></TableFooter>}
      />
    </div>
  );
};

export default CreditRulesTable;
