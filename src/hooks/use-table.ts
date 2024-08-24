import { useState, useEffect, useMemo } from 'react';

export interface IFilterCriteria {
  type: 'range' | 'date' | 'array' | 'string' | 'boolean';
  value: any;
}
export type FilterState = Partial<Record<string, IFilterCriteria>>;

interface AnyObject {
  [key: string]: any;
}

export function useTable<T extends AnyObject>(
  initialData: T[],
  countPerPage: number = 10,
  initialFilterState?: FilterState
) {
  const [data, setData] = useState(initialData);

  /*
   * Dummy loading state.
   */
  const [isLoading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(false);
  }, []);

  /*
   * Handle row selection
   */
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const handleRowSelect = (recordKey: string) => {
    const selectedKeys = [...selectedRowKeys];
    if (selectedKeys.includes(recordKey)) {
      setSelectedRowKeys(selectedKeys.filter((key) => key !== recordKey));
    } else {
      setSelectedRowKeys([...selectedKeys, recordKey]);
    }
  };
  const handleSelectAll = () => {
    if (selectedRowKeys.length === data.length) {
      setSelectedRowKeys([]);
    } else {
      setSelectedRowKeys(data.map((record) => record.id));
    }
  };

  /*
   * Handle sorting
   */
  const [sortConfig, setSortConfig] = useState<AnyObject>({
    key: null,
    direction: null,
  });

  function sortData(data: T[], sortKey: string, sortDirection: string) {
    return [...data].sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (aValue < bValue) {
        return sortDirection === 'asc' ? -1 : 1;
      } else if (aValue > bValue) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }

  const sortedData = useMemo(() => {
    let newData = data;
    if (!sortConfig.key) {
      return newData;
    }
    return sortData(newData, sortConfig.key, sortConfig.direction);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortConfig, data]);

  function handleSort(key: string) {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  }

  /*
   * Handle pagination
   */
  const [currentPage, setCurrentPage] = useState(1);
  function paginatedData(data: T[] = sortedData) {
    const start = (currentPage - 1) * countPerPage;
    const end = start + countPerPage;

    if (data?.length > start) return data.slice(start, end);
    return data;
  }

  function handlePaginate(pageNumber: number) {
    setCurrentPage(pageNumber);
  }

  /*
   * Handle delete
   */
  function handleDelete(id: string | string[]) {
    const updatedData = Array.isArray(id)
      ? data.filter((item) => !id.includes(item.id))
      : data.filter((item) => item.id !== id);

    setData(updatedData);
  }

  /*
   * Handle Filters and searching
   */

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterState>(initialFilterState ?? {});

  // function updateFilter(columnId: string, filterValue: string | any[]) {
  //   if (!Array.isArray(filterValue) && !isString(filterValue)) {
  //     throw new Error('filterValue data type should be string or array of any');
  //   }

  //   if (Array.isArray(filterValue) && filterValue.length !== 2) {
  //     throw new Error('filterValue data must be an array of length 2');
  //   }
  //   setFilters((prevFilters) => ({
  //     ...prevFilters,
  //     [columnId]: filterValue,
  //   }));
  // }

  function updateFilter(
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) {
    // Type checking and validation
    if (filterType === 'string' && typeof filterValue !== 'string') {
      throw new Error(
        'filterValue data type should be string for string filters'
      );
    }

    if (
      (filterType === 'range' || filterType === 'date') &&
      (!Array.isArray(filterValue) || filterValue.length !== 2)
    ) {
      throw new Error(
        'filterValue data must be an array of length 2 for range or date filters'
      );
    }

    if (filterType === 'array' && !Array.isArray(filterValue)) {
      throw new Error(
        'filterValue data type should be an array for array filters'
      );
    }

    if (filterType === 'boolean' && typeof filterValue !== 'boolean') {
      throw new Error(
        'filterValue data type should be boolean for boolean filters'
      );
    }

    setFilters((prevFilters: FilterState) => ({
      ...prevFilters,
      [columnId]: { type: filterType, value: filterValue },
    }));
  }

  // function applyFilters() {
  //   const searchTermLower = searchTerm.toLowerCase();
  //   return (
  //     sortedData
  //       ?.filter((item) => {
  //         const isMatchingItem = Object.entries(filters).some(
  //           ([columnId, filterValue]) => {
  //             if (
  //               Array.isArray(filterValue) &&
  //               typeof filterValue[1] === 'object'
  //             ) {
  //               const itemValue = new Date(item[columnId]);
  //               return (
  //                 // @ts-ignore
  //                 itemValue >= filterValue[0] && itemValue <= filterValue[1]
  //               );
  //             }
  //             if (
  //               Array.isArray(filterValue) &&
  //               typeof filterValue[1] === 'string'
  //             ) {
  //               const itemPrice = Math.ceil(Number(item[columnId]));
  //               return (
  //                 itemPrice >= Number(filterValue[0]) &&
  //                 itemPrice <= Number(filterValue[1])
  //               );
  //             }
  //             if (isString(filterValue) && !Array.isArray(filterValue)) {
  //               const itemValue =
  //                 typeof item[columnId] === 'object'
  //                   ? item[columnId].name?.toLowerCase()
  //                   : item[columnId]?.toString().toLowerCase();
  //               if (itemValue !== filterValue.toString().toLowerCase()) {
  //                 return false;
  //               }
  //               return true;
  //             }
  //           }
  //         );
  //         return isMatchingItem;
  //       })
  //       // global search after running filters
  //       .filter((item) =>
  //         Object.values(item).some((value) =>
  //           typeof value === 'object'
  //             ? value &&
  //               Object.values(value).some(
  //                 (nestedItem) =>
  //                   nestedItem &&
  //                   String(nestedItem).toLowerCase().includes(searchTermLower)
  //               )
  //             : value && String(value).toLowerCase().includes(searchTermLower)
  //         )
  //       )
  //   );
  // }

  interface IFilterCriteria {
    type: 'range' | 'date' | 'array' | 'string' | 'boolean';
    value: any;
  }

  function applyFilters() {
    const searchTermLower = searchTerm.toLowerCase();
    return (
      sortedData
        .filter((item) => {
          return Object.entries(filters).some(([key, criteria]) => {
            const itemValue = item[key];
            const filterValue = criteria?.value;

            switch (criteria?.type) {
              case 'range':
                if (Array.isArray(filterValue) && filterValue.length === 2) {
                  const [min, max]: any = filterValue;
                  return itemValue >= min && itemValue <= max;
                }
                return true;

              case 'date':
                if (Array.isArray(filterValue) && filterValue.length === 2) {
                  const [start, end]: any = filterValue;
                  return (
                    new Date(itemValue) >= new Date(start) &&
                    new Date(itemValue) <= new Date(end)
                  );
                }
                return true;

              case 'array':
                // if (Array.isArray(filterValue) && filterValue.length > 0) {
                //   return filterValue.includes(itemValue);
                // }
                return (
                  filterValue.includes(itemValue) ||
                  filterValue.includes(itemValue?.name)
                );

              case 'string':
                return (
                  typeof filterValue === 'string' && itemValue === filterValue
                );

              case 'boolean':
                return (
                  typeof filterValue === 'boolean' && itemValue === filterValue
                );

              default:
                return true;
            }
          });
        })
        //global search after running filters
        .filter((item) =>
          Object.values(item).some((value) =>
            typeof value === 'object'
              ? value &&
                Object.values(value).some(
                  (nestedItem) =>
                    nestedItem &&
                    String(nestedItem).toLowerCase().includes(searchTermLower)
                )
              : value && String(value).toLowerCase().includes(searchTermLower)
          )
        )
    );
  }

  /*
   * Handle searching
   */
  function handleSearch(searchValue: string) {
    setSearchTerm(searchValue);
  }

  function searchedData() {
    if (!searchTerm) return sortedData;

    const searchTermLower = searchTerm.toLowerCase();

    return sortedData.filter((item) =>
      Object.values(item).some((value) =>
        typeof value === 'object'
          ? value &&
            Object.values(value).some(
              (nestedItem) =>
                nestedItem &&
                String(nestedItem).toLowerCase().includes(searchTermLower)
            )
          : value && String(value).toLowerCase().includes(searchTermLower)
      )
    );
  }

  /*
   * Reset search and filters
   */
  function handleReset() {
    setData(() => initialData);
    handleSearch('');
    if (initialFilterState) return setFilters(initialFilterState);
  }

  /*
   * Set isFiltered and final filtered data
   */
  const isFiltered = applyFilters()?.length > 0;
  function calculateTotalItems() {
    if (isFiltered) {
      return applyFilters().length;
    }
    if (searchTerm) {
      return searchedData().length;
    }
    return sortedData?.length;
  }
  const filteredAndSearchedData = isFiltered ? applyFilters() : searchedData();
  let tableData = paginatedData(filteredAndSearchedData);

  /*
   * Go to first page when data is filtered and searched
   */
  useEffect(() => {
    handlePaginate(1);
  }, [isFiltered, searchTerm]);

  // Set Data state when initialData changes
  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  // useTable returns
  return {
    isLoading,
    isFiltered,
    tableData,
    // pagination
    currentPage,
    handlePaginate,
    totalItems: calculateTotalItems(),
    // sorting
    sortConfig,
    handleSort,
    // row selection
    selectedRowKeys,
    setSelectedRowKeys,
    handleRowSelect,
    handleSelectAll,
    // searching
    searchTerm,
    handleSearch,
    // filters
    filters,
    updateFilter,
    applyFilters,
    handleDelete,
    handleReset,
  };
}
