import { useState, useEffect, useMemo, useRef, useCallback } from 'react';

export interface IFilterCriteria {
  type: 'range' | 'date' | 'array' | 'string' | 'boolean' | 'benefactors';
  value: any;
}
export type FilterState = Partial<Record<string, IFilterCriteria>>;

export interface SortConfig {
  key: string | null;
  direction: 'asc' | 'desc' | null;
}

interface AnyObject {
  [key: string]: any;
}

export function useTable<T extends AnyObject>(
  initialData: T[],
  countPerPage: number = 10,
  applyFilters: (data: T[], filters: FilterState, searchTerm: string) => T[],
  initialFilterState?: FilterState
) {
  const [data, setData] = useState(initialData);
  const [isLoading, setLoading] = useState(true);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [sortConfig, setSortConfig] = useState<AnyObject>({
    key: null,
    direction: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterState>(initialFilterState ?? {});

  useEffect(() => {
    setLoading(false);
  }, []);

  const handleRowSelect = useCallback((recordKey: string) => {
    setSelectedRowKeys((prev) =>
      prev.includes(recordKey)
        ? prev.filter((key) => key !== recordKey)
        : [...prev, recordKey]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedRowKeys((prev) =>
      prev.length === data.length ? [] : data.map((record) => record.id)
    );
  }, [data]);

  function sortData(data: T[], sortKey: string, sortDirection: string) {
    return [...data].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  const sortedData = useMemo(() => {
    return sortConfig.key
      ? sortData(data, sortConfig.key, sortConfig.direction)
      : data;
  }, [sortConfig, data]);

  const handleSort = useCallback((key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  function paginatedData(data: T[]) {
    const start = (currentPage - 1) * countPerPage;
    return data.slice(start, start + countPerPage);
  }

  const handlePaginate = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
  }, []);

  const handleDelete = useCallback((id: string | string[]) => {
    setData((prev) =>
      prev.filter((item) =>
        Array.isArray(id) ? !id.includes(item.id) : item.id !== id
      )
    );
  }, []);

  const updateFilter = useCallback(
    (
      columnId: string,
      filterValue: string | boolean | Date | any[],
      filterType: IFilterCriteria['type']
    ) => {
      setFilters((prev) => ({
        ...prev,
        [columnId]: { type: filterType, value: filterValue },
      }));
    },
    []
  );

  // Store applyFilters in a ref to avoid it as a useMemo dependency
  const applyFiltersRef = useRef(applyFilters);
  applyFiltersRef.current = applyFilters;

  const filteredAndSearchedData = useMemo(() => {
    return applyFiltersRef.current(sortedData, filters, searchTerm);
  }, [sortedData, filters, searchTerm]);

  const isFiltered = useMemo(() => {
    if (!initialFilterState) return false;

    // Function to check if array contains only empty strings or other falsy values
    const isArrayEmptyOrBlank = (arr: any) =>
      Array.isArray(arr) && arr.every((item) => !item);

    // Helper to compare arrays (order-independent for status filters, order-dependent for dates)
    const arraysEqual = (arr1: any[], arr2: any[]) => {
      if (arr1.length !== arr2.length) return false;

      // For date arrays or when any item is null/undefined, compare by position
      if (
        arr1.some((item) => item === null || item === undefined) ||
        arr2.some((item) => item === null || item === undefined)
      ) {
        return arr1.every((item, index) => item === arr2[index]);
      }

      // For other arrays (like status filters), sort and compare
      const sorted1 = [...arr1].sort();
      const sorted2 = [...arr2].sort();
      return sorted1.every((item, index) => item === sorted2[index]);
    };

    // Get all unique keys from both current filters and initial state
    const allKeys = new Set([
      ...Object.keys(filters),
      ...Object.keys(initialFilterState),
    ]);

    // Check if any filter differs from its default state
    return Array.from(allKeys).some((key) => {
      const currentFilter = filters[key]?.value;
      const defaultFilter = initialFilterState[key]?.value;

      // If current filter doesn't exist but default does, it's filtered
      if (currentFilter === undefined && defaultFilter !== undefined) {
        return true;
      }

      // If default doesn't exist but current does and is not empty, it's filtered
      if (defaultFilter === undefined && currentFilter !== undefined) {
        if (Array.isArray(currentFilter)) {
          return (
            !isArrayEmptyOrBlank(currentFilter) && currentFilter.length > 0
          );
        }
        return true;
      }

      // Handle array comparisons
      if (Array.isArray(defaultFilter)) {
        if (!Array.isArray(currentFilter)) return true;
        if (isArrayEmptyOrBlank(currentFilter)) return false;
        return !arraysEqual(currentFilter, defaultFilter);
      }

      // Handle date range comparisons (object with start/end or array of dates)
      if (typeof defaultFilter === 'object' && defaultFilter !== null) {
        if (!Array.isArray(currentFilter)) return true;
        if (isArrayEmptyOrBlank(currentFilter)) return false;
        return !arraysEqual(currentFilter, defaultFilter);
      }

      // For other types like boolean or single values
      return currentFilter !== defaultFilter;
    });
  }, [filters, initialFilterState]);

  const totalItems = filteredAndSearchedData.length;

  const tableData = paginatedData(filteredAndSearchedData);

  const prevSearchTermRef = useRef(searchTerm);
  const prevFiltersRef = useRef(filters);

  useEffect(() => {
    const filtersChanged =
      JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);
    const searchChanged = prevSearchTermRef.current !== searchTerm;

    if (filtersChanged || searchChanged) {
      handlePaginate(1); // Reset only if filters or search term changed
    }

    prevFiltersRef.current = filters;
    prevSearchTermRef.current = searchTerm;
  }, [filters, searchTerm, handlePaginate]);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleReset = useCallback(() => {
    setData(initialData);
    setSearchTerm('');
    setFilters(initialFilterState ?? {});
  }, [initialData, initialFilterState]);

  return {
    isLoading,
    tableData,
    currentPage,
    handlePaginate,
    totalItems,
    isFiltered,
    sortConfig,
    handleSort,
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    searchTerm,
    handleSearch: setSearchTerm,
    filters,
    updateFilter,
    handleDelete,
    handleReset,
  };
}
