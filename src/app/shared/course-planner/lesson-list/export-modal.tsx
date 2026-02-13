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
import type { TLesson } from '@/data/api/helper/fahrschule/lesson';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface LessonExportModalProps {
  onClose: () => void;
  lessons: TLesson[];
}

function getLessonExportColumns(t: (key: string) => string): ExportColumn[] {
  return [
    { key: 'description', header: t('lessonExport.columns.description') },
    {
      key: 'start',
      header: t('lessonExport.columns.start'),
      formatter: (val: any) =>
        val
          ? new Date(val).toLocaleString('de-DE', {
              dateStyle: 'short',
              timeStyle: 'short',
            })
          : '',
    },
    {
      key: 'end',
      header: t('lessonExport.columns.end'),
      formatter: (val: any) =>
        val
          ? new Date(val).toLocaleString('de-DE', {
              dateStyle: 'short',
              timeStyle: 'short',
            })
          : '',
    },
    {
      key: 'instructor',
      header: t('lessonExport.columns.instructor'),
      formatter: (val: any) =>
        val
          ? [val.first_name, val.last_name].filter(Boolean).join(' ')
          : '',
    },
    {
      key: 'training_course',
      header: t('lessonExport.columns.course'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'students',
      header: t('lessonExport.columns.studentCount'),
      formatter: (val: any) =>
        Array.isArray(val) ? String(val.length) : '0',
    },
    {
      key: 'chapters',
      header: t('lessonExport.columns.chapters'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    { key: 'status', header: t('lessonExport.columns.status') },
    {
      key: 'created_at',
      header: t('lessonExport.columns.createdAt'),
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
    labelKey: 'lessonExport.formats.csv',
    descKey: 'lessonExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'lessonExport.formats.excel',
    descKey: 'lessonExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'lessonExport.formats.json',
    descKey: 'lessonExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'lessonExport.formats.pdf',
    descKey: 'lessonExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function LessonExportModal({
  onClose,
  lessons,
}: LessonExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getLessonExportColumns(t);
    exportData(selectedFormat, {
      filename: 'unterrichtsstunden',
      title: t('lessonExport.title'),
      columns,
      data: lessons,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('lessonExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('lessonExport.subtitle', { count: lessons.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('lessonExport.selectFormat')}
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
          {t('lessonExport.export')}
        </Button>
      </div>
    </div>
  );
}
