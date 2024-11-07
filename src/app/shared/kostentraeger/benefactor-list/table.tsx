'use client';

import React, { useCallback, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import { getColumns } from '@/app/shared/kostentraeger/benefactor-list/columns';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import toast from 'react-hot-toast';
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { IFilterState } from '@/app/(dashboard)/fs-manager/fahrschueler/student-table';

const FilterElement = dynamic(
  () => import('@/app/shared/kostentraeger/benefactor-list/filter-element'),
  { ssr: false }
);
const TableFooter = dynamic(() => import('@/app/shared/table-footer'), {
  ssr: false,
});

const filterState: IFilterState = {
  startDate: { type: 'date', value: [null, null] },
  endDate: { type: 'date', value: [null, null] },
  status: { type: 'string', value: '' },
  showArchived: { type: 'boolean', value: false },
};

export default function CourseTable() {
  const [pageSize, setPageSize] = useState(15);
  const store = useBenefactorStore();
  const [benefactorList, setBenefactorList] = useState<TBenefactor[]>(
    store.benefactors.filter((benefactor) => benefactor.archived_at !== null) ||
      []
  );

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
  } = useTable(benefactorList, pageSize, () => [], filterState);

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
    setBenefactorList(
      store.benefactors.filter((benefactor) => !benefactor.archived_at) || []
    );
  }, [store.benefactors]);

  // Show only archived benefactorList when filter is active
  useEffect(() => {
    if (filters.showArchived?.value === 'true') {
      // @ts-ignore
      setBenefactorList(
        store.benefactors.filter((benefactor) => benefactor.archived_at)
      );
      setSelectedRowKeys([]);
    } else {
      // @ts-ignore
      setBenefactorList(
        store.benefactors.filter((benefactor) => !benefactor.archived_at)
      );
      setSelectedRowKeys([]);
    }
  }, [filters.showArchived]);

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
