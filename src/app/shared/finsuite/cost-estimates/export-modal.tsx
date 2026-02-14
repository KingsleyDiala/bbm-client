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
import type { CostEstimate } from '@/data/api/helper/fahrschule/cost-estimate-data';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface CostEstimateExportModalProps {
  onClose: () => void;
  estimates: CostEstimate[];
}

function getCostEstimateExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    {
      key: 'estimate_number_formatted',
      header: t('costEstimateExport.columns.estimateNumber'),
    },
    { key: 'type', header: t('costEstimateExport.columns.type') },
    {
      key: 'recipient_name',
      header: t('costEstimateExport.columns.recipientName'),
    },
    {
      key: 'recipient_email',
      header: t('costEstimateExport.columns.recipientEmail'),
    },
    {
      key: 'class',
      header: t('costEstimateExport.columns.class'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'price_list',
      header: t('costEstimateExport.columns.priceList'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'subtotal',
      header: t('costEstimateExport.columns.subtotal'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'total_amount',
      header: t('costEstimateExport.columns.totalAmount'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    { key: 'status', header: t('costEstimateExport.columns.status') },
    {
      key: 'valid_until',
      header: t('costEstimateExport.columns.validUntil'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'created_at',
      header: t('costEstimateExport.columns.createdAt'),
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
    labelKey: 'costEstimateExport.formats.csv',
    descKey: 'costEstimateExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'costEstimateExport.formats.excel',
    descKey: 'costEstimateExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'costEstimateExport.formats.json',
    descKey: 'costEstimateExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'costEstimateExport.formats.pdf',
    descKey: 'costEstimateExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function CostEstimateExportModal({
  onClose,
  estimates,
}: CostEstimateExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getCostEstimateExportColumns(t);
    exportData(selectedFormat, {
      filename: 'kostenvoranschlaege',
      title: t('costEstimateExport.title'),
      columns,
      data: estimates,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('costEstimateExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('costEstimateExport.subtitle', { count: estimates.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('costEstimateExport.selectFormat')}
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
          {t('costEstimateExport.export')}
        </Button>
      </div>
    </div>
  );
}
