'use client';

import React, { useCallback, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/roles-permissions/users-table/columns';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { TUser } from '@/data/api/helper/user';
import { useQuery, useQueryClient } from 'react-query';
import userApi from '@/data/api/general/user-api';
import toast from 'react-hot-toast';
import { Text } from 'rizzui';
import ApiError from '@/components/ui/api-error';
import CreateUser from '../create-user';
import { useTheme } from 'next-themes';
import { useCustomModal } from '../../modal-views/use-custom-modal';
import AlertComponent from '@/components/alert';
import { QUERY_KEYS } from '@/config/query-config';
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
  const [pageSize, setPageSize] = useState(10);
  const theme = useTheme();
  const { openModal, closeModal } = useCustomModal();
  const queryClient = useQueryClient();
  const usersQuery = useQuery(QUERY_KEYS.USERS, {
    queryFn: () => userApi.getAll(),
    onError: () => toast.error(<Text as="b">Fehler beim Laden von Daten</Text>),
  });

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await userApi.deleteUser({ ids: [id] });

      await queryClient.invalidateQueries('users');

      closeModal();

      toast.success(<Text as="b">Benutzer gelöscht</Text>);

      handleDelete(id);
    } catch (error) {
      toast.error(
        <Text as="b">Fehler beim Löschen eines Benutzers aufgetreten</Text>
      );
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPromptModal = (id: string) => {
    openModal({
      view: (
        <AlertComponent
          className="p-0 dark:bg-gray-50"
          title="Bist du dir absolut sicher?"
          description={
            'Dieser Benutzer wird gelöscht und diese Aktion kann nicht rückgängig gemacht werden. Möchtest du immer noch fortfahren?'
          }
          actionButton={{
            onClick: async () => await onDeleteItem(id),
            color: 'danger',
            label: 'Löschen',
          }}
          cancelButton={{
            label: 'Abbrechen',
            onClick: () => closeModal(),
          }}
        />
      ),
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    });
  };

  // Filter function
  const applyFilters = (
    data: TUser[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by status
      if (filters?.status?.value) {
        if (filters.status.value !== (item.status as any)) return false;
      }

      // Filter by search term
      if (searchTerm) {
        filters;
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

  const onEdit = (user: TUser) => {
    openModal({
      view: <CreateUser user={user} />,
      className: 'max-w-[1000px]',
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    });
  };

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
  } = useTable(
    usersQuery.data?.data ?? [],
    pageSize,
    applyFilters,
    filterState
  );

  const columns = useMemo(
    () =>
      getColumns({
        data: usersQuery.data?.data ?? [],
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem: openPromptModal,
        onChecked: handleRowSelect,
        handleSelectAll,
        onEdit,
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
