'use client';

import { Button } from '@/components/ui/button';
import Spinner from '@/components/ui/spinner';
import FileFilters from '@/app/shared/file/manager/file-filters';
import { useGrid } from './use-grid';
import Grid from './grid';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import React, { useMemo } from 'react';
import type { IFilterCriteria } from '@/hooks/use-table';
import ApiError from '@/components/ui/api-error';

const tableDataPerPage = 30;

const defaultFilterState: Partial<Record<string, IFilterCriteria>> = {
  type: { type: 'array', value: [] },
  created_at: { type: 'date', value: [] },
};

interface FileGridProps {
  data: TFile[];
  isLoading: boolean;
  isError: boolean;
  error: any;
  refetch: VoidFunction;
}
export default function FileGrid(props: FileGridProps) {
  const [filterState, setFilterState] =
    React.useState<Partial<Record<string, IFilterCriteria>>>(
      defaultFilterState
    );

  // Memoize filterState to avoid unnecessary re-renders
  const memoizedFilterState = useMemo(
    () => filterState,
    [
      filterState.type?.value?.toString(),
      filterState.created_at?.value?.toString(),
    ]
  );

  const {
    isLoading,
    paginatedData,
    remainingItems,
    searchTerm,
    handleDelete,
    handleSearch,
    handleLoadMore,
  } = useGrid(props.data, tableDataPerPage, memoizedFilterState);

  // Helper to update a filter
  const updateFilter = React.useCallback(
    (
      columnId: string,
      filterValue: any,
      filterType: IFilterCriteria['type']
    ) => {
      setFilterState((prev) => ({
        ...prev,
        [columnId]: { type: filterType, value: filterValue },
      }));
    },
    []
  );

  const isFiltered = Object.values(filterState).some((f) =>
    f?.value && Array.isArray(f?.value) ? f.value.length > 0 : !!f?.value
  );

  if (props.isLoading || isLoading) {
    return (
      <div className="grid h-32 flex-grow place-content-center items-center">
        <Spinner size="xl" />
      </div>
    );
  }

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
    <>
      <FileFilters
        isFiltered={isFiltered}
        selectedFilter={filterState}
        filters={filterState}
        updateFilter={updateFilter}
        onSearch={handleSearch}
        searchTerm={searchTerm}
      />
      <Grid data={paginatedData} onDeleteItem={handleDelete} />

      {remainingItems > 0 && (
        <div className="mt-5 flex flex-col items-center xs:mt-6 sm:mt-8">
          <Button
            isLoading={isLoading}
            onClick={() => handleLoadMore()}
            color="primary"
            variant="solid"
          >
            Mehr laden
          </Button>
        </div>
      )}
    </>
  );
}
