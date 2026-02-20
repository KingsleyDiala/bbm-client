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
  studentId: string;
  variant?: 'modern' | 'minimal' | 'classic' | 'elegant' | 'retro';
  scroll?: {
    x?: number;
    y?: number;
  };
};

export default function InvoicesTable({
  studentId,
  pageSize = 100,
  variant = 'modern',
  scroll = { x: 520, y: 400 },
  className,
}: InvoicesTableProps) {
  const { t: tCommon } = useCommonTranslation();
  const tInvoice = useTranslations('invoice');
  const { openInvoiceView } = useInvoiceViewModal();

  // Fetch invoices for this student
  const { data: invoicesResponse, isLoading: isQueryLoading } = useQuery({
    queryKey: ['STUDENT_INVOICES', studentId],
    queryFn: async () => {
      const response = await invoiceApiHelper.getStudentInvoices(studentId);
      return response.data.data;
    },
    enabled: !!studentId,
    staleTime: 30_000,
  });

  // Filter to only show invoices where the student is the payer (no benefactor)
  const invoices = useMemo(
    () =>
      (invoicesResponse?.invoices || []).filter(
        (invoice) => !invoice.benefactor_id
      ),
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
          item.status,
          item.invoice_type,
        ].some((value) => value?.toLowerCase().includes(searchTermLower));
        if (!matchesSearch) return false;
      }

      return true;
    });
  };

  const { isLoading, sortConfig, tableData, handleSort } = useTable(
    invoices,
    pageSize,
    applyFilters
  );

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

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    0
  );

  return (
    <div className={cn('table-wrapper max-w-full flex-grow', className)}>
      <ControlledTable
        isLoading={isLoading || isQueryLoading}
        data={tableData}
        // @ts-ignore
        columns={visibleColumns}
        scroll={{ x: columnMinWidth, y: scroll?.y }}
        variant={variant}
      />
    </div>
  );
}
