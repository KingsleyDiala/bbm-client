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
import type { TrainingInvoiceWithRelations } from '@/data/api/helper/fahrschule/invoice-data';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface InvoiceExportModalProps {
  onClose: () => void;
  invoices: TrainingInvoiceWithRelations[];
}

function getInvoiceExportColumns(t: (key: string) => string): ExportColumn[] {
  return [
    {
      key: 'invoice_number_formatted',
      header: t('invoiceExport.columns.invoiceNumber'),
    },
    { key: 'invoice_type', header: t('invoiceExport.columns.type') },
    {
      key: 'student',
      header: t('invoiceExport.columns.student'),
      formatter: (val: any) =>
        val
          ? [val.first_name, val.last_name].filter(Boolean).join(' ')
          : '',
    },
    {
      key: 'benefactor',
      header: t('invoiceExport.columns.benefactor'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'subtotal',
      header: t('invoiceExport.columns.subtotal'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'tax_amount',
      header: t('invoiceExport.columns.taxAmount'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'total_amount',
      header: t('invoiceExport.columns.totalAmount'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'amount_paid',
      header: t('invoiceExport.columns.amountPaid'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'balance_due',
      header: t('invoiceExport.columns.balanceDue'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    { key: 'status', header: t('invoiceExport.columns.status') },
    {
      key: 'issue_date',
      header: t('invoiceExport.columns.issueDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'due_date',
      header: t('invoiceExport.columns.dueDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'paid_at',
      header: t('invoiceExport.columns.paidAt'),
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
    labelKey: 'invoiceExport.formats.csv',
    descKey: 'invoiceExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'invoiceExport.formats.excel',
    descKey: 'invoiceExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'invoiceExport.formats.json',
    descKey: 'invoiceExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'invoiceExport.formats.pdf',
    descKey: 'invoiceExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function InvoiceExportModal({
  onClose,
  invoices,
}: InvoiceExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getInvoiceExportColumns(t);
    exportData(selectedFormat, {
      filename: 'rechnungen',
      title: t('invoiceExport.title'),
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
          {t('invoiceExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('invoiceExport.subtitle', { count: invoices.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('invoiceExport.selectFormat')}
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
          {t('invoiceExport.export')}
        </Button>
      </div>
    </div>
  );
}
