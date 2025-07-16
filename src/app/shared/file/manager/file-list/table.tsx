'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { Button } from '@/components/ui/button';
import { useColumn } from '@/hooks/use-column';
import { getColumns } from '@/app/shared/file/manager/file-list/columns';
import FileFilters from '@/app/shared/file/manager/file-filters';
import ControlledTable from '@/components/controlled-table';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { isSameDay, isWithinInterval, parseISO } from 'date-fns';
import ApiError from '@/components/ui/api-error';
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  type: { type: 'array', value: [] },
  created_at: { type: 'array', value: [] },
};

export default function FileListTable({
  className,
  ...props
}: {
  className?: string;
  data: TFile[];
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetch: VoidFunction;
}) {
  const [pageSize, setPageSize] = useState(10);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = (id: string) => {
    handleDelete(id);
  };

  // Filter function
  const applyFilters = (
    data: TFile[],
    state: FilterState,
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

      // Filter by type
      if (state.type?.value?.length) {
        if (
          !item.type ||
          !state.type.value.some((typeValue: string) =>
            item.type.includes(typeValue)
          )
        ) {
          return false;
        }
      }

      // Filter by created_at (date or range)
      if (state.created_at?.value) {
        const value = state.created_at.value;
        if (
          Array.isArray(value) &&
          value.length === 2 &&
          value[0] &&
          value[1]
        ) {
          // value can be Date or string
          const startDate =
            value[0] instanceof Date
              ? value[0]
              : typeof value[0] === 'string'
              ? parseISO(value[0])
              : null;
          const endDate =
            value[1] instanceof Date
              ? value[1]
              : typeof value[1] === 'string'
              ? parseISO(value[1])
              : null;
          const itemDate = item.created_at ? parseISO(item.created_at) : null;
          if (
            !itemDate ||
            !startDate ||
            !endDate ||
            !isWithinInterval(itemDate, { start: startDate, end: endDate })
          ) {
            return false;
          }
        } else if (value.length === 1 && value[0]) {
          const filterDate =
            value[0] instanceof Date
              ? value[0]
              : typeof value[0] === 'string'
              ? parseISO(value[0])
              : null;
          const itemDate = item.created_at ? parseISO(item.created_at) : null;
          if (!itemDate || !filterDate || !isSameDay(itemDate, filterDate)) {
            return false;
          }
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
    filters,
    updateFilter,
    searchTerm,
    handleSearch,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    isFiltered,
  } = useTable(
    (props.data as TFile[]) ?? [],
    pageSize,
    applyFilters,
    filterState
  );

  const columns = useMemo(
    () =>
      getColumns({
        data: props.data,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
      }),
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

  if (props.isError) {
    return (
      <ApiError
        error={props.error as any}
        retry={props.refetch}
        width={100}
        height={100}
      />
    );
  }

  return (
    <div className={className}>
      <FileFilters
        isFiltered={isFiltered}
        filters={filters}
        updateFilter={updateFilter}
        onSearch={handleSearch}
        searchTerm={searchTerm}
        selectedFilter={filters}
      />
      <ControlledTable
        isLoading={isLoading || props.isLoading}
        showLoadingText={true}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: 1300 }}
        variant="modern"
        tableLayout="fixed"
        rowKey={(record) => record.id}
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
              handleDelete(ids);
            }}
          >
            <Button size="sm" className="dark:bg-gray-300 dark:text-gray-800">
              Download {selectedRowKeys.length}{' '}
              {selectedRowKeys.length > 1 ? 'Files' : 'File'}
            </Button>
          </TableFooter>
        }
      />
    </div>
  );
}
