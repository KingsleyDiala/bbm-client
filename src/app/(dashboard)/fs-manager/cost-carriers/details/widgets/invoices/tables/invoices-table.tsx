'use client';

import React, { useMemo } from 'react';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import ControlledTable from '@/components/controlled-table';
import cn from '@/utils/class-names';
import { getColumns } from './columns';
import { useQuery } from '@tanstack/react-query';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import {
  invoiceApiHelper,
  TrainingInvoiceWithRelations,
} from '@/data/api/helper/fahrschule/invoice-data';
import { useInvoiceViewModal } from '@/components/invoice/invoice-view-modal';

type InvoicesTableProps = {
  className?: string;
  pageSize?: number;
  benefactorId: string;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  scroll?: {
    x?: number;
    y?: number;
  };
};

export default function InvoicesTable({
  benefactorId,
  pageSize = 100,
  variant = 'modern',
  scroll = { x: 520, y: 400 },
  className,
}: InvoicesTableProps) {
  const { t: tCommon } = useCommonTranslation();
  const tInvoice = useTranslations('invoice');
  const { openInvoiceView } = useInvoiceViewModal();

  // Fetch invoices for this benefactor
  const {
    data: invoicesResponse,
    isLoading: isQueryLoading,
  } = useQuery({
    queryKey: ['BENEFACTOR_INVOICES', benefactorId],
    queryFn: async () => {
      const response = await invoiceApiHelper.getBenefactorInvoices(benefactorId);
      return response.data.data;
    },
    enabled: !!benefactorId,
    staleTime: 30_000,
  });

  const invoices = useMemo(
    () => invoicesResponse?.invoices || [],
    [invoicesResponse?.invoices]
  );

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  // View invoice in modal
  const onViewInvoice = (invoice: TrainingInvoiceWithRelations) => {
    openInvoiceView(invoice);
  };

  // Filter function
  const applyFilters = (
    data: TrainingInvoiceWithRelations[],
    _: FilterState,
    searchTerm: string
  ) => {
    return data.filter((item) => {
      // Filter by search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        const matchesSearch = [
          item.invoice_number_formatted,
          item.student?.first_name,
          item.student?.last_name,
          item.status,
          item.invoice_type,
        ].some((value) => value?.toLowerCase().includes(searchTermLower));
        if (!matchesSearch) return false;
      }

      return true;
    });
  };

  const {
    isLoading,
    sortConfig,
    tableData,
    handleSort,
  } = useTable(invoices, pageSize, applyFilters);

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onViewInvoice,
        tInvoice: tInvoice as (key: string) => string,
        tCommon: tCommon as (key: string) => string,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sortConfig.key, sortConfig.direction, onViewInvoice]
  );

  const { visibleColumns } = useColumn(columns);

  return (
    <div className={cn('table-wrapper max-w-full flex-grow', className)}>
      <ControlledTable
        isLoading={isLoading || isQueryLoading}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={scroll}
        variant={variant}
      />
    </div>
  );
}
