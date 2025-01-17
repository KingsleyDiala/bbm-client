'use client';

import React from 'react';
import { filterData } from '@/utils/filter-data';

export function useColumn<T extends Record<string, any>>(
  columnsData: T[],
  tableName?: string,
  initialCheckedColumns?: (string | boolean)[]
) {
  const localStorageKey = `checkedColumns_${tableName}`;

  // Get initial state from local storage or use provided initial state
  const getInitialCheckedColumns = () => {
    const savedState = tableName
      ? localStorage.getItem(localStorageKey)
      : false;
    return savedState
      ? (JSON.parse(savedState) as string[])
      : initialCheckedColumns?.length
      ? initialCheckedColumns
      : columnsData.map((column) => !column?.hidden && column.dataIndex);
  };

  const [checkedColumns, setCheckedColumns] = React.useState<string[]>(
    getInitialCheckedColumns
  );

  // Update local storage whenever checkedColumns changes
  React.useEffect(() => {
    localStorage.setItem(localStorageKey, JSON.stringify(checkedColumns));
  }, [checkedColumns]);

  const visibleColumns = React.useMemo(
    () => filterData(columnsData, checkedColumns),
    [columnsData, checkedColumns]
  );

  return { visibleColumns, checkedColumns, setCheckedColumns };
}
