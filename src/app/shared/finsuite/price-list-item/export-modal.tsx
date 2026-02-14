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
import type { TPriceListItem } from 'store/fs-manager/finsuite/price-list-store';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface PriceListItemExportModalProps {
  onClose: () => void;
  items: TPriceListItem[];
}

function getPriceListItemExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    {
      key: 'entry_type',
      header: t('priceListItemExport.columns.entryType'),
      formatter: (val: any) => val?.name ?? '',
    },
    { key: 'description', header: t('priceListItemExport.columns.description') },
    {
      key: 'class',
      header: t('priceListItemExport.columns.class'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'main_class_price',
      header: t('priceListItemExport.columns.mainClassPrice'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'additional_class_price',
      header: t('priceListItemExport.columns.additionalClassPrice'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'upgrade_price',
      header: t('priceListItemExport.columns.upgradePrice'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'tax_rate',
      header: t('priceListItemExport.columns.taxRate'),
      formatter: (val: any) => (val?.rate !== undefined ? `${val.rate}%` : ''),
    },
    {
      key: 'price_list',
      header: t('priceListItemExport.columns.priceList'),
      formatter: (val: any) => val?.name ?? '',
    },
    { key: 'status', header: t('priceListItemExport.columns.status') },
    {
      key: 'created_at',
      header: t('priceListItemExport.columns.createdAt'),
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
    labelKey: 'priceListItemExport.formats.csv',
    descKey: 'priceListItemExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'priceListItemExport.formats.excel',
    descKey: 'priceListItemExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'priceListItemExport.formats.json',
    descKey: 'priceListItemExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'priceListItemExport.formats.pdf',
    descKey: 'priceListItemExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function PriceListItemExportModal({
  onClose,
  items,
}: PriceListItemExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getPriceListItemExportColumns(t);
    exportData(selectedFormat, {
      filename: 'preislisten-positionen',
      title: t('priceListItemExport.title'),
      columns,
      data: items,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('priceListItemExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('priceListItemExport.subtitle', { count: items.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('priceListItemExport.selectFormat')}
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
          {t('priceListItemExport.export')}
        </Button>
      </div>
    </div>
  );
}
