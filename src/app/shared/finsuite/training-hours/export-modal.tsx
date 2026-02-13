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
import type { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface TrainingHoursExportModalProps {
  onClose: () => void;
  trainingHours: TTrainingHour[];
}

function getTrainingHoursExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    {
      key: 'class',
      header: t('trainingHoursExport.columns.class'),
      formatter: (val: any) => val?.name ?? '',
    },
    { key: 'type', header: t('trainingHoursExport.columns.type') },
    {
      key: 'product',
      header: t('trainingHoursExport.columns.product'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'mandatory_hours',
      header: t('trainingHoursExport.columns.mandatoryHours'),
    },
    {
      key: 'mins_per_hour',
      header: t('trainingHoursExport.columns.minsPerHour'),
    },
    {
      key: 'created_at',
      header: t('trainingHoursExport.columns.createdAt'),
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
    labelKey: 'trainingHoursExport.formats.csv',
    descKey: 'trainingHoursExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'trainingHoursExport.formats.excel',
    descKey: 'trainingHoursExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'trainingHoursExport.formats.json',
    descKey: 'trainingHoursExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'trainingHoursExport.formats.pdf',
    descKey: 'trainingHoursExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function TrainingHoursExportModal({
  onClose,
  trainingHours,
}: TrainingHoursExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getTrainingHoursExportColumns(t);
    exportData(selectedFormat, {
      filename: 'ausbildungsstunden',
      title: t('trainingHoursExport.title'),
      columns,
      data: trainingHours,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('trainingHoursExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('trainingHoursExport.subtitle', { count: trainingHours.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('trainingHoursExport.selectFormat')}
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
          {t('trainingHoursExport.export')}
        </Button>
      </div>
    </div>
  );
}
