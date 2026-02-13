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
import type { FinancialDiscrepancy } from '@/types/reconciliation';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface DiscrepancyExportModalProps {
  onClose: () => void;
  discrepancies: FinancialDiscrepancy[];
}

function getDiscrepancyExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    {
      key: 'entity_type',
      header: t('discrepancyExport.columns.entityType'),
    },
    { key: 'entity_id', header: t('discrepancyExport.columns.entityId') },
    {
      key: 'discrepancy_type',
      header: t('discrepancyExport.columns.discrepancyType'),
    },
    { key: 'description', header: t('discrepancyExport.columns.description') },
    {
      key: 'stored_value',
      header: t('discrepancyExport.columns.storedValue'),
    },
    {
      key: 'calculated_value',
      header: t('discrepancyExport.columns.calculatedValue'),
    },
    { key: 'difference', header: t('discrepancyExport.columns.difference') },
    { key: 'status', header: t('discrepancyExport.columns.status') },
    {
      key: 'resolution_notes',
      header: t('discrepancyExport.columns.resolutionNotes'),
      formatter: (val: any) => val ?? '',
    },
    {
      key: 'detected_at',
      header: t('discrepancyExport.columns.detectedAt'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'resolved_at',
      header: t('discrepancyExport.columns.resolvedAt'),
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
    labelKey: 'discrepancyExport.formats.csv',
    descKey: 'discrepancyExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'discrepancyExport.formats.excel',
    descKey: 'discrepancyExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'discrepancyExport.formats.json',
    descKey: 'discrepancyExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'discrepancyExport.formats.pdf',
    descKey: 'discrepancyExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function DiscrepancyExportModal({
  onClose,
  discrepancies,
}: DiscrepancyExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getDiscrepancyExportColumns(t);
    exportData(selectedFormat, {
      filename: 'diskrepanzen',
      title: t('discrepancyExport.title'),
      columns,
      data: discrepancies,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('discrepancyExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('discrepancyExport.subtitle', { count: discrepancies.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('discrepancyExport.selectFormat')}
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
          {t('discrepancyExport.export')}
        </Button>
      </div>
    </div>
  );
}
