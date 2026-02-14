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
import type { TTestPlan } from 'store/fs-manager/test-store';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface ExamExportModalProps {
  onClose: () => void;
  exams: TTestPlan[];
}

function getExamExportColumns(t: (key: string) => string): ExportColumn[] {
  return [
    {
      key: 'test_center',
      header: t('examExport.columns.testCenter'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'test_center',
      header: t('examExport.columns.address'),
      formatter: (val: any) =>
        [val?.address, val?.postcode, val?.city].filter(Boolean).join(', '),
    },
    {
      key: 'date',
      header: t('examExport.columns.date'),
      formatter: (val: any) =>
        val
          ? new Date(val).toLocaleDateString('de-DE', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : '',
    },
    {
      key: 'type',
      header: t('examExport.columns.type'),
    },
    {
      key: 'classes',
      header: t('examExport.columns.classes'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    {
      key: 'seats_available',
      header: t('examExport.columns.seatsAvailable'),
    },
    {
      key: 'seats_booked',
      header: t('examExport.columns.seatsBooked'),
    },
    {
      key: 'status',
      header: t('examExport.columns.status'),
    },
    {
      key: 'notes',
      header: t('examExport.columns.notes'),
      formatter: (val: any) => val ?? '',
    },
    {
      key: 'created_at',
      header: t('examExport.columns.createdAt'),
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
    labelKey: 'examExport.formats.csv',
    descKey: 'examExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'examExport.formats.excel',
    descKey: 'examExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'examExport.formats.json',
    descKey: 'examExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'examExport.formats.pdf',
    descKey: 'examExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function ExamExportModal({
  onClose,
  exams,
}: ExamExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getExamExportColumns(t);
    exportData(selectedFormat, {
      filename: 'pruefungen',
      title: t('examExport.title'),
      columns,
      data: exams,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('examExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('examExport.subtitle', { count: exams.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('examExport.selectFormat')}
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
          {t('examExport.export')}
        </Button>
      </div>
    </div>
  );
}
