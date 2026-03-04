'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import type { LeaveRequest } from '@/data/api/helper/fahrschule/leave-request';

type BasicTableWidgetProps = {
  className?: string;
  pageSize?: number;
  columns: any[];
  data: LeaveRequest[];
  isLoading?: boolean;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  scroll?: {
    x?: number;
    y?: number;
  };
};

const applyFilters = (
  data: LeaveRequest[],
  _: FilterState,
  searchTerm: string
) => {
  let filtered = data;

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.leave_type?.toLowerCase().includes(term) ||
        item.status?.toLowerCase().includes(term) ||
        item.notes?.toLowerCase().includes(term)
    );
  }

  // Sort by created_at descending (most recent first)
  return [...filtered].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
};

export default function LeaveRequestsTable({
  data = [],
  columns,
  isLoading: externalLoading,
  pageSize = 100,
  variant = 'modern',
  scroll = { x: 520, y: 400 },
}: BasicTableWidgetProps) {
  const { isLoading, tableData } = useTable(data, pageSize, applyFilters);

  const { visibleColumns } = useColumn(columns);

  const columnMinWidth = visibleColumns.reduce(
    (acc: number, col: any) => acc + (col.width || 0),
    0
  );

  return (
    <div className={cn('table-wrapper flex-grow')}>
      <ControlledTable
        isLoading={externalLoading || isLoading}
        data={tableData}
        columns={visibleColumns}
        scroll={{ x: columnMinWidth, y: scroll?.y }}
        variant={variant}
      />
    </div>
  );
}
