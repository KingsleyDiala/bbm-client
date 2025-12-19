'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TStudentExam } from '@/types/student-exam';
import {
  useCommonTranslation,
  TableTranslationFn,
} from '@/hooks/use-translation';
import { useLocale } from 'next-intl';
import { Language } from '@/lib/i18n-constants';

type ColumnTypes = {
  data?: TStudentExam[];
  sortConfig?: any;
  checkedItems?: string[];
  handleSelectAll?: any;
  onDeleteItem: (id: string) => void;
  onEditItem: (exam: TStudentExam) => void;
  onViewItem?: (exam: TStudentExam) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t: TableTranslationFn;
  locale?: Language;
};

type StudentExamTableProps = {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  getColumns: (props: ColumnTypes) => any;
  data: TStudentExam[];
  onEditItem: (exam: TStudentExam) => void;
  onDeleteItem: (id: string) => void;
  onViewItem?: (exam: TStudentExam) => void;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  noGutter?: boolean;
  sticky?: boolean;
  scroll?: {
    x?: number;
    y?: number;
  };
};

export default function StudentExamTable({
  data = [],
  getColumns,
  pageSize = 7,
  variant = 'modern',
  noGutter,
  sticky,
  onEditItem,
  onDeleteItem,
  onViewItem,
  scroll = { x: 800 },
}: StudentExamTableProps) {
  const { t } = useCommonTranslation();
  const locale = useLocale() as Language;

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Filter function
  const applyFilters = (
    data: TStudentExam[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch =
          item.exam_type?.toLowerCase().includes(searchTermLower) ||
          item.class?.name?.toLowerCase().includes(searchTermLower) ||
          item.exam_location?.toLowerCase().includes(searchTermLower) ||
          item.examiner_name?.toLowerCase().includes(searchTermLower);
        if (!itemMatchesSearch) return false;
      }
      return true;
    });
  };

  const {
    isLoading,
    sortConfig,
    tableData,
    handleSort,
    handleDelete,
    selectedRowKeys,
    handleRowSelect,
    handleSelectAll,
  } = useTable(data, pageSize, applyFilters);

  const columns = React.useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        onHeaderCellClick,
        onDeleteItem: (id: string) => {
          onDeleteItem(id);
          handleDelete(id);
        },
        onEditItem,
        onViewItem,
        checkedItems: selectedRowKeys,
        onChecked: handleRowSelect,
        handleSelectAll,
        t,
        locale,
      }),
    [
      selectedRowKeys,
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      onEditItem,
      onViewItem,
      handleRowSelect,
      handleSelectAll,
      data,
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
        isLoading={isLoading}
        data={tableData}
        columns={visibleColumns}
        scroll={scroll}
        sticky={sticky}
        variant={variant}
      />
    </div>
  );
}
