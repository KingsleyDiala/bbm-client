'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { getLedgerColumns } from './ledger-columns';
import { useCommonTranslation } from '@/hooks/use-translation';
import type { FinancialLedgerEntry } from '@/types/reconciliation';

type LedgerTableWidgetProps = {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  setPageSize?: React.Dispatch<React.SetStateAction<number>>;
  data: FinancialLedgerEntry[];
  enablePagination?: boolean;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  enableSearch?: boolean;
  paginatorClassName?: string;
  searchPlaceholder?: string;
  noGutter?: boolean;
  scroll?: {
    x?: number;
    y?: number;
  };
  sticky?: boolean;
  isLoading?: boolean;
};

export default function LedgerTable({
  data = [],
  pageSize = 100,
  setPageSize,
  enablePagination,
  variant = 'modern',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 700, y: 400 },
  ...props
}: LedgerTableWidgetProps) {
  const { t } = useCommonTranslation();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Filter function
  const applyFilters = (
    data: FinancialLedgerEntry[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const matchDescription = item.description
          ?.toLowerCase()
          .includes(searchTermLower);
        const matchEntryType = item.entry_type
          ?.toLowerCase()
          .includes(searchTermLower);
        if (!matchDescription && !matchEntryType) return false;
      }

      return true;
    });
  };

  const {
    isLoading,
    sortConfig,
    totalItems,
    tableData,
    currentPage,
    handleSort,
    handlePaginate,
  } = useTable(data, pageSize, applyFilters);

  const columns = React.useMemo(
    () =>
      getLedgerColumns({
        data: tableData,
        sortConfig,
        onHeaderCellClick,
        t,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onHeaderCellClick, sortConfig.key, sortConfig.direction]
  );

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <div
      className={cn(
        'table-wrapper max-w-full flex-grow',
        noGutter && 'w-[1000px]'
      )}
    >
      <ControlledTable
        isLoading={isLoading || props.isLoading}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: columnMinWidth, y: scroll?.y }}
        sticky={sticky}
        variant={variant}
        {...(enablePagination && {
          paginatorOptions: {
            pageSize,
            ...(setPageSize && { setPageSize }),
            total: totalItems,
            current: currentPage,
            onChange: (page: number) => handlePaginate(page),
          },
          paginatorClassName: cn(
            'mt-4 lg:mt-5',
            noGutter && 'px-5 lg:px-7',
            paginatorClassName
          ),
        })}
      />
    </div>
  );
}
