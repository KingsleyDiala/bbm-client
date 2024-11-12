'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/kostentraeger/benefactor-list/columns';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import toast from 'react-hot-toast';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';
import { getLocalTimeZone } from '@internationalized/date';

const FilterElement = dynamic(
  () => import('@/app/shared/kostentraeger/benefactor-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  status: { type: 'array', value: [] },
  showArchived: { type: 'boolean', value: false },
  branch: { type: 'array', value: [] },
  balance: { type: 'range', value: ['', ''] },
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useBenefactorStore();
  const [benefactorList, setBenefactorList] = useState<TBenefactor[]>(
    store.benefactors
  );

  // Filter function
  const applyFilters = (
    data: TBenefactor[],
    filters: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by archived status
      if (filters.showArchived?.value) {
        if (!item.archived_at) return false;
      } else if (item.archived_at) {
        return false;
      }

      // Filter by branch
      if (
        filters?.branch?.value?.length &&
        filters.branch.value.some((value: string) => value !== '')
      ) {
        if (!filters.branch.value?.includes(item.branch?.id)) return false;
      }

      // Filter by status
      if (
        filters?.status?.value?.length &&
        filters.status.value.some((value: string) => value !== '')
      ) {
        if (!filters.status.value?.includes(item.status)) return false;
      }

      // Filter by date range
      if (filters?.createdAt?.value?.length === 2 && item.created_at) {
        const [startDate, endDate] = filters.createdAt.value;
        if (startDate && endDate) {
          const studentDate = new Date(item.created_at).toLocaleDateString();
          const start = new Date(
            startDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();
          const end = new Date(
            endDate?.toDate(getLocalTimeZone())
          ).toLocaleDateString();

          if (studentDate < start || studentDate > end) {
            // Exclude dates before start or after end
            return false;
          }
        }
      }

      // Filter by balance, including negative numbers and ranges spanning negative to positive
      if (filters.balance?.value.length === 2 && item.balance) {
        const [start, end] = filters.balance.value;
        if (start && end) {
          // Ensure both start and end are defined
          if (
            Number.parseFloat(item.balance.toString()) <
              Number.parseFloat(start.toString()) ||
            Number.parseFloat(item.balance.toString()) >
              Number.parseFloat(end.toString())
          ) {
            return false; // Exclude items outside the specified range
          }
        }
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
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    handleDelete,
    handleReset,
  } = useTable(benefactorList, pageSize, applyFilters, filterState);

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = useCallback(async (id: string) => {
    try {
      await benefactorApi.update({ id, deleted_at: new Date().toISOString() });
      store.removeBenefactor(id);
      handleDelete(id);
      toast.success('kostenträger gelöscht');
    } catch (error) {
      toast.error('Fehler beim Löschen des kostenträgers');
      console.error(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onArchiveItem = useCallback(async (id: string) => {
    try {
      await benefactorApi.update({
        id,
        archived_at: new Date().toISOString(),
        status: 'Archiviert',
      });
      setBenefactorList((prev) =>
        prev.filter((benefactor) => benefactor.id !== id)
      );
      toast.success('kostenträger erfolgreich archiviert');
    } catch (error) {
      toast.error('Fehler beim Archivieren des kostenträgers');
    }
  }, []);

  const onRestoreItem = useCallback(async (id: string) => {
    try {
      const response = await benefactorApi.update({
        id,
        archived_at: null,
        status: 'Aktiv',
      });
      store.updateBenefactor(response.data);
      toast.success('kostenträger erfolgreich wiederhergestellt');
    } catch (error) {
      toast.error('Fehler beim Wiederherstellen des kostenträgers');
    }
  }, []);

  const columns = React.useMemo(
    () =>
      getColumns({
        data: store.benefactors,
        sortConfig,
        checkedItems: selectedRowKeys,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        handleSelectAll,
        onArchiveItem,
        onRestoreItem,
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

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // Show only active benefactorList when filter is not active
  useEffect(() => {
    // @ts-ignore
    setBenefactorList(store.benefactors);
  }, [store.benefactors]);

  return (
    <>
      <ControlledTable
        variant="modern"
        data={tableData}
        isLoading={isLoading}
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
          />
        }
        tableFooter={
          <TableFooter
            checkedItems={selectedRowKeys}
            handleDelete={(ids: string[]) => {
              setSelectedRowKeys([]);
              handleDelete(ids);
            }}
          ></TableFooter>
        }
        className="overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60 [&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center [&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0 [&_thead.rc-table-thead]:border-t-0"
      />
    </>
  );
}
