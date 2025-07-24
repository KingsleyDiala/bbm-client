'use client';

import React, { useCallback } from 'react';
import dynamic from 'next/dynamic';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import StudentDetailsView from '@/app/(dashboard)/fs-manager/fahrschueler/details/student-details-view';

// Dynamically import ControlledTable for performance
const ControlledTable = dynamic(() => import('@/components/controlled-table'), {
  ssr: false,
});

type ColumnTypes = {
  data?: any[];
  sortConfig?: any;
  checkedItems?: string[];
  handleSelectAll?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onViewStudent: (student: TStudent) => void;
};

type BasicTableWidgetProps = {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  setPageSize?: React.Dispatch<React.SetStateAction<number>>;
  getColumns: ({
    data,
    sortConfig,
    checkedItems,
    handleSelectAll,
    onDeleteItem,
    onHeaderCellClick,
    onChecked,
  }: ColumnTypes) => any;
  data: any[];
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
};

export default function StudentsTable({
  data = [],
  getColumns,
  pageSize = 50,
  setPageSize,
  enablePagination,
  variant = 'classic',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 500, y: 400 },
}: BasicTableWidgetProps) {
  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });
  const { openModal, closeModal } = useStackedModal();

  const onDeleteItem = (id: string) => {
    handleDelete(id);
  };

  // Filter function
  const applyFilters = (
    data: TStudent[],
    _: FilterState,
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

      return true;
    });
  };

  const onViewStudent = useCallback(
    (student: TStudent) => {
      openModal(<StudentDetailsView onClose={closeModal} student={student} />, {
        size: '5xl',
        className: 'max-w-[1900px]',
      });
    },
    [openModal, closeModal]
  );

  const {
    isLoading,
    sortConfig,
    totalItems,
    tableData,
    currentPage,
    handleSort,
    handleDelete,
    handlePaginate,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
  } = useTable(data, pageSize, applyFilters);

  // Memoize columns to avoid unnecessary recalculations
  const columns = React.useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        onHeaderCellClick,
        onDeleteItem,
        checkedItems: selectedRowKeys,
        onChecked: handleRowSelect,
        handleSelectAll,
        onViewStudent,
      }),
    [
      data,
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

  return (
    <div className={cn('table-wrapper flex-grow', noGutter && 'w-[1000px]')}>
      <ControlledTable
        isLoading={isLoading}
        data={tableData}
        columns={visibleColumns}
        variant={variant}
        scroll={scroll}
        sticky={sticky}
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
