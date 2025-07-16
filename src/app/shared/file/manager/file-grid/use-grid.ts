import { useState, useEffect, useRef } from 'react';
import type { IFilterCriteria } from '@/hooks/use-table';

interface AnyObject {
  [key: string]: any;
}

export function useGrid<T extends AnyObject>(
  initialData: T[],
  countPerPage: number = 10,
  filterState?: Partial<Record<string, IFilterCriteria>>
) {
  const [data, setData] = useState(initialData);
  const [sortConfig, setSortConfig] = useState<AnyObject>({
    key: null,
    direction: null,
  });
  const [currentItems, setCurrentItems] = useState(countPerPage);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setLoading] = useState(true);

  const prevFilterState = useRef<
    Partial<Record<string, IFilterCriteria>> | undefined
  >(undefined);
  const prevInitialData = useRef<T[] | undefined>(undefined);

  // Ensure data updates when initialData prop changes
  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  useEffect(() => {
    setLoading(false);
  }, []);

  // Reset pagination when filters or data change (with stable comparison)
  useEffect(() => {
    // Compare filterState shallowly (by keys and values)
    const filterChanged = (() => {
      if (!prevFilterState.current && filterState) return true;
      if (!filterState && prevFilterState.current) return true;
      if (!filterState && !prevFilterState.current) return false;
      const prevKeys = Object.keys(prevFilterState.current || {});
      const currKeys = Object.keys(filterState || {});
      if (prevKeys.length !== currKeys.length) return true;
      for (const key of currKeys) {
        const prevVal = prevFilterState.current?.[key]?.value;
        const currVal = filterState?.[key]?.value;
        if (Array.isArray(prevVal) && Array.isArray(currVal)) {
          if (
            prevVal.length !== currVal.length ||
            prevVal.some((v, i) => v !== currVal[i])
          )
            return true;
        } else if (prevVal !== currVal) {
          return true;
        }
      }
      return false;
    })();
    const dataChanged = prevInitialData.current !== initialData;
    if ((filterChanged || dataChanged) && currentItems !== countPerPage) {
      setCurrentItems(countPerPage);
    }
    prevFilterState.current = filterState;
    prevInitialData.current = initialData;
  }, [filterState, initialData, countPerPage, currentItems]);

  // Filtering logic
  const applyFilters = (items: T[]) => {
    let filtered = [...items];
    if (filterState) {
      // Type filter (array of types)
      if (
        filterState.type &&
        Array.isArray(filterState.type.value) &&
        filterState.type.value.length > 0
      ) {
        filtered = filtered.filter((item) =>
          filterState.type!.value.some((typeValue: string) =>
            item.type.includes(typeValue)
          )
        );
      }
      // Date filter (created_at: [start, end])
      if (
        filterState.created_at &&
        Array.isArray(filterState.created_at.value) &&
        filterState.created_at.value.length === 2 &&
        filterState.created_at.value[0] &&
        filterState.created_at.value[1]
      ) {
        const [start, end] = filterState.created_at.value;
        // Only filter if both are valid dates
        const startDate =
          typeof start === 'string' || start instanceof Date
            ? new Date(start)
            : null;
        const endDate =
          typeof end === 'string' || end instanceof Date ? new Date(end) : null;
        if (
          startDate &&
          endDate &&
          !isNaN(startDate.getTime()) &&
          !isNaN(endDate.getTime())
        ) {
          filtered = filtered.filter((item) => {
            const created = new Date(item.created_at);
            return created >= startDate && created <= endDate;
          });
        }
      }
    }
    return filtered;
  };

  const sortedData = () => {
    if (!sortConfig.key) {
      return data;
    }

    return [...data].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  // Apply filters, then search, then paginate
  const filteredAndSearchedData = () => {
    let filtered = applyFilters(sortedData());
    if (searchTerm) {
      filtered = filtered.filter((item: any) =>
        Object.values(item).some((value) => {
          return typeof value === 'object'
            ? value &&
                Object.values(value).some(
                  (nestedItem) =>
                    nestedItem &&
                    String(nestedItem)
                      .toLowerCase()
                      .includes(searchTerm.toLowerCase())
                )
            : value &&
                String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }
    return filtered;
  };

  const paginatedData = filteredAndSearchedData().slice(0, currentItems);

  const handleSort = (key: string) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleLoadMore = () => {
    const remainCount = filteredAndSearchedData().length - currentItems;
    const remainingItemsCount =
      remainCount > countPerPage ? countPerPage : remainCount;
    setCurrentItems((prev) => prev + remainingItemsCount);
  };

  const handleSearch = (searchValue: string) => {
    setSearchTerm(searchValue);
  };

  const handleDelete = (id: string) => {
    setData(data.filter((item: any) => item.id !== id));
  };

  return {
    isLoading,
    sortConfig,
    paginatedData,
    searchTerm,
    totalItems: filteredAndSearchedData().length,
    remainingItems: filteredAndSearchedData().length - currentItems,
    handleSort,
    handleDelete,
    handleSearch,
    handleLoadMore,
  };
}
