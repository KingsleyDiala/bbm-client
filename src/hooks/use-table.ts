import { useState, useEffect, useMemo, useRef } from 'react';

export interface IFilterCriteria {
  type: 'range' | 'date' | 'array' | 'string' | 'boolean' | 'benefactors';
  value: any;
}
export type FilterState = Partial<Record<string, IFilterCriteria>>;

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

  const handleRowSelect = (recordKey: string) => {
    setSelectedRowKeys((prev) =>
      prev.includes(recordKey)
        ? prev.filter((key) => key !== recordKey)
        : [...prev, recordKey]
    );
  };

  const handleSelectAll = () => {
    setSelectedRowKeys(
      selectedRowKeys.length === data.length
        ? []
        : data.map((record) => record.id)
    );
  };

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

  function handleSort(key: string) {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }

  function paginatedData(data: T[]) {
    const start = (currentPage - 1) * countPerPage;
    return data.slice(start, start + countPerPage);
  }

  function handlePaginate(pageNumber: number) {
    setCurrentPage(pageNumber);
  }

  function handleDelete(id: string | string[]) {
    setData((prev) =>
      prev.filter((item) =>
        Array.isArray(id) ? !id.includes(item.id) : item.id !== id
      )
    );
  }

  function updateFilter(
    columnId: string,
    filterValue: string | boolean | Date | any[],
    filterType: IFilterCriteria['type']
  ) {
    setFilters((prev) => ({
      ...prev,
      [columnId]: { type: filterType, value: filterValue },
    }));
  }

  const filteredAndSearchedData = useMemo(() => {
    return applyFilters(sortedData, filters, searchTerm);
  }, [sortedData, filters, searchTerm, applyFilters]);

  const isFiltered = useMemo(() => {
    // Check if there are any active filters by comparing with the default filter state
    return Object.keys(filters).some((key) => {
      const currentFilter = filters[key]?.value;
      const defaultFilter =
        initialFilterState && initialFilterState[key]?.value;

      // Function to check if array contains only empty strings or other falsy values
      const isArrayEmptyOrBlank = (arr: any) =>
        Array.isArray(arr) && arr.every((item) => !item);

      // Handle different types based on filter type
      if (Array.isArray(defaultFilter)) {
        return (
          Array.isArray(currentFilter) &&
          !isArrayEmptyOrBlank(currentFilter) && // Ensure array is not just empty strings or nulls
          currentFilter.some((item, index) => item !== defaultFilter[index])
        );
      } else if (typeof defaultFilter === 'object' && defaultFilter !== null) {
        return (
          Array.isArray(currentFilter) &&
          !isArrayEmptyOrBlank(currentFilter) && // Check for empty strings in date arrays
          currentFilter.some((item, index) => item !== defaultFilter[index])
        );
      } else {
        // For other types like boolean or single values
        return currentFilter !== defaultFilter;
      }
    });
  }, [filters]);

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
  }, [filters, searchTerm]);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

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
    handleReset: () => {
      setData(initialData);
      setSearchTerm('');
      setFilters(initialFilterState ?? {});
    },
  };
}
