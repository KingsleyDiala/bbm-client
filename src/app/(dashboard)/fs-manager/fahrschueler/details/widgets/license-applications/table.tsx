'use client';

import React from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { TLicenseApplication } from '@/types/license-application';
import { useTranslations, useLocale } from 'next-intl';
import { Language } from '@/lib/i18n-constants';

interface LicenseApplicationTableProps {
  title?: React.ReactNode;
  className?: string;
  pageSize?: number;
  getColumns: (props: any) => any;
  data: TLicenseApplication[];
  onEditItem: (application: TLicenseApplication) => void;
  onDeleteItem: (id: string) => void;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  noGutter?: boolean;
  sticky?: boolean;
  scroll?: {
    x?: number;
    y?: number;
  };
  isLoading?: boolean;
}

export default function LicenseApplicationTable({
  data = [],
  getColumns,
  pageSize = 10,
  variant = 'modern',
  noGutter,
  sticky,
  onEditItem,
  onDeleteItem,
  scroll = { x: 800 },
  isLoading: externalLoading,
}: LicenseApplicationTableProps) {
  const t = useTranslations('licenseApplications');
  const locale = useLocale() as Language;

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // Filter function
  const applyFilters = (
    data: TLicenseApplication[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const itemMatchesSearch =
          item.class?.name?.toLowerCase().includes(searchTermLower) ||
          item.status?.toLowerCase().includes(searchTermLower) ||
          item.authority_reference?.toLowerCase().includes(searchTermLower);
        if (!itemMatchesSearch) return false;
      }
      return true;
    });
  };

  const { isLoading, sortConfig, tableData, handleSort } = useTable(
    data,
    pageSize,
    applyFilters
  );

  const columns = React.useMemo(
    () =>
      getColumns({
        data,
        sortConfig,
        onHeaderCellClick,
        onDeleteItem,
        onEditItem,
        t,
        locale,
      }),
    [
      sortConfig.key,
      sortConfig.direction,
      onDeleteItem,
      onEditItem,
      data,
      locale,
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
        isLoading={isLoading || externalLoading}
        data={tableData}
        columns={visibleColumns}
        scroll={scroll}
        sticky={sticky}
        variant={variant}
      />
    </div>
  );
}
