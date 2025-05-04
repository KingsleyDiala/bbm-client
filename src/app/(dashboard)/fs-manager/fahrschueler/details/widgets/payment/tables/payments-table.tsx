'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { getColumns } from './columns';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';
import PaymentView from '../../../../new-entries/payment';
import useStudentStore from 'store/fs-manager/students';
import { useTheme } from 'next-themes';

type BasicTableWidgetProps = {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  setPageSize?: React.Dispatch<React.SetStateAction<number>>;
  data: TCreditTransaction[];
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

export default function PaymentTable({
  data = [],
  pageSize = 100,
  setPageSize,
  enablePagination,
  variant = 'modern',
  paginatorClassName,
  noGutter,
  sticky,
  scroll = { x: 520, y: 400 },
  ...props
}: BasicTableWidgetProps) {
  const { openModal, closeModal } = useCustomModal();
  const studentStore = useStudentStore();
  const theme = useTheme();

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onDeleteItem = (id: string) => {
    handleDelete(id);
  };

  // Filter function
  const applyFilters = (
    data: TCreditTransaction[],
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

  const onEdit = (data: TCreditTransaction) => {
    const student = studentStore.getStudent(data.student_id);
    if (student) {
      closeModal();
      openModal({
        view: (
          <PaymentView
            student={student}
            credit_transaction={data}
            closeModal={closeModal}
          />
        ),
        className: 'max-w-[800px] dark:bg-gray-50',
        backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
      });
    }
  };

  const onCopy = React.useCallback((id: string) => {
    console.log(id);
  }, []);

  const columns = React.useMemo(
    () =>
      getColumns({
        sortConfig,
        onHeaderCellClick,
        onDeleteItem,
        onChecked: handleRowSelect,
        onEdit: onEdit,
        onCopy,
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

  const { visibleColumns } = useColumn(columns);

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
        scroll={scroll}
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
