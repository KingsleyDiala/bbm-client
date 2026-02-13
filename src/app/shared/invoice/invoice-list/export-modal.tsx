'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Text, Title } from '@/components/ui/text';
import { AdvancedRadio } from '@/components/ui/advanced-radio';
import cn from '@/utils/class-names';
import {
  PiFileCsvDuotone,
  PiFileXlsDuotone,
  PiBracketsCurlyDuotone,
  PiPrinterDuotone,
} from 'react-icons/pi';
import type { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface StandaloneInvoiceExportModalProps {
  onClose: () => void;
  invoices: StandaloneInvoiceWithRelations[];
}

function getStandaloneInvoiceExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    {
      key: 'invoice_number_formatted',
      header: t('standaloneInvoiceExport.columns.invoiceNumber'),
    },
    {
      key: 'customer',
      header: t('standaloneInvoiceExport.columns.customer'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'invoice_type',
      header: t('standaloneInvoiceExport.columns.type'),
    },
    {
      key: 'total_amount',
      header: t('standaloneInvoiceExport.columns.totalAmount'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'amount_paid',
      header: t('standaloneInvoiceExport.columns.amountPaid'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'balance_due',
      header: t('standaloneInvoiceExport.columns.balanceDue'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    { key: 'status', header: t('standaloneInvoiceExport.columns.status') },
    {
      key: 'issue_date',
      header: t('standaloneInvoiceExport.columns.issueDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'due_date',
      header: t('standaloneInvoiceExport.columns.dueDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'paid_at',
      header: t('standaloneInvoiceExport.columns.paidAt'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'created_at',
      header: t('standaloneInvoiceExport.columns.createdAt'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
  ];
}

const formatOptions: {
  value: ExportFormat;
  labelKey: string;
  descKey: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'csv',
    labelKey: 'standaloneInvoiceExport.formats.csv',
    descKey: 'standaloneInvoiceExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'standaloneInvoiceExport.formats.excel',
    descKey: 'standaloneInvoiceExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'standaloneInvoiceExport.formats.json',
    descKey: 'standaloneInvoiceExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'standaloneInvoiceExport.formats.pdf',
    descKey: 'standaloneInvoiceExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function StandaloneInvoiceExportModal({
  onClose,
  invoices,
}: StandaloneInvoiceExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getStandaloneInvoiceExportColumns(t);
    exportData(selectedFormat, {
      filename: 'rechnungen-standalone',
      title: t('standaloneInvoiceExport.title'),
      columns,
      data: invoices,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('standaloneInvoiceExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('standaloneInvoiceExport.subtitle', { count: invoices.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('standaloneInvoiceExport.selectFormat')}
        </Text>
        <div className="grid grid-cols-2 gap-3">
          {formatOptions.map((option) => (
            <AdvancedRadio
              key={option.value}
              name="export-format"
              value={option.value}
              checked={selectedFormat === option.value}
              onChange={() => setSelectedFormat(option.value)}
              className={cn(
                'flex h-full cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all hover:border-primary',
                selectedFormat === option.value
                  ? 'border-primary ring-1 ring-primary'
                  : 'border-gray-200'
              )}
            >
              <span className="mt-0.5 shrink-0">{option.icon}</span>
              <div className="flex-1">
                <Text className="font-medium text-gray-900">
                  {t(option.labelKey)}
                </Text>
                <Text className="text-sm text-gray-500">
                  {t(option.descKey)}
                </Text>
              </div>
            </AdvancedRadio>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button color="primary" onClick={handleExport}>
          {t('standaloneInvoiceExport.export')}
        </Button>
      </div>
    </div>
  );
}
