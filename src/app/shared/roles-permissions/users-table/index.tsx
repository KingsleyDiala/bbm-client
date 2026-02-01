'use client';

import React, { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/roles-permissions/users-table/columns';
import { IFilterState } from '@/app/(dashboard)/fs-manager/students/student-table';
import { TUser } from '@/data/api/helper/user';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import userApi from '@/data/api/general/user-api';
import toast from 'react-hot-toast';
import { Text } from 'rizzui';
import ApiError from '@/components/ui/api-error';
import CreateUser from '../create-user';
import AlertComponent from '@/components/alert';
import { QUERY_KEYS } from '@/config/query-config';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
const FilterElement = dynamic(
  () => import('@/app/shared/roles-permissions/users-table/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  roles: { type: 'array', value: [] },
  status: { type: 'string', value: '' },
};

export default function UsersTable() {
  const t = useTranslations('common.account.settings.usersTable');
  const tCommon = useTranslations('common');
  const [pageSize, setPageSize] = useState(10);
  const { openModal, closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const usersQuery = useQuery({
    queryKey: [QUERY_KEYS.USERS],
    queryFn: () => userApi.getAll(),
  });

  // Handle error (v5 pattern)
  React.useEffect(() => {
    if (usersQuery.error) {
      showError(t('loading'), { title: tCommon('error') });
    }
  }, [usersQuery.error, t, tCommon, showError]);

  // Filter function
  const applyFilters = useCallback(
    (data: TUser[], filters: FilterState, searchTerm: string) => {
      return data.filter((item) => {
        // Filter by status
        if (filters?.status?.value) {
          if (filters.status.value !== (item.status as any)) return false;
        }

        // Filter by roles
        if (
          filters?.roles?.value &&
          Array.isArray(filters.roles.value) &&
          filters.roles.value.length > 0
        ) {
          const selectedRoleIds = filters.roles.value as string[];
          // Check if user has any of the selected roles
          const userRoleIds =
            item.roles?.map((accountRole) => accountRole.role?.id) ?? [];
          const hasMatchingRole = selectedRoleIds.some((roleId) =>
            userRoleIds.includes(roleId)
          );
          if (!hasMatchingRole) return false;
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

        return true;
      });
    },
    []
  );

  const onEdit = useCallback(
    (user: TUser) => {
      openModal(<CreateUser user={user} />, {
        className: 'max-w-[1000px]',
      });
    },
    [openModal]
  );

  const tableDataSource = useMemo(() => {
    return usersQuery.data?.data ?? [];
  }, [usersQuery.data?.data]);

  const {
    isLoading,
    isFiltered,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(tableDataSource, pageSize, applyFilters, filterState);

  const openPromptModal = useCallback(
    (id: string) => {
      const handleDeleteClick = async () => {
        try {
          await userApi.deleteUser({ ids: [id] });
          await queryClient.invalidateQueries({ queryKey: ['users'] });
          closeModal();
          toast.success(<Text as="b">{t('deleteSuccess')}</Text>);
          handleDelete(id);
        } catch (error: any) {
          showError(
            error?.response?.data?.message ||
              error?.message ||
              t('deleteError'),
            { title: tCommon('error') }
          );
        }
      };

      openModal(
        <AlertComponent
          className="p-0"
          title={t('deleteConfirmation.title')}
          description={t('deleteConfirmation.description')}
          actionButton={{
            onClick: handleDeleteClick,
            color: 'danger',
            label: t('deleteConfirmation.confirmButton'),
          }}
          cancelButton={{
            label: t('deleteConfirmation.cancelButton'),
            onClick: () => closeModal(),
          }}
        />
      );
    },
    [openModal, closeModal, queryClient, handleDelete, t, tCommon, showError]
  );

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
        data: tableDataSource,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem: openPromptModal,
        onChecked: handleRowSelect,
        handleSelectAll,
        onEdit,
        t,
      }),
    [
      tableDataSource,
      selectedRowKeys,
      onHeaderCellClick,
      sortConfig.key,
      sortConfig.direction,
      openPromptModal,
      handleRowSelect,
      handleSelectAll,
      onEdit,
      t,
    ]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  if (usersQuery.isError) {
    return (
      <ApiError retry={usersQuery.refetch} error={usersQuery.error as any} />
    );
  }

  return (
    <div className="mt-14">
      <FilterElement
        isFiltered={isFiltered}
        filters={filters}
        updateFilter={updateFilter}
        handleReset={handleReset}
        onSearch={handleSearch}
        searchTerm={searchTerm}
      />
      <ControlledTable
        variant="modern"
        scroll={{ x: columnMinWidth }}
        data={tableData}
        isLoading={isLoading || usersQuery.isLoading}
        showLoadingText={true}
        // @ts-ignore
        columns={visibleColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: totalItems,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        tableFooter={<TableFooter checkedItems={selectedRowKeys} />}
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </div>
  );
}
