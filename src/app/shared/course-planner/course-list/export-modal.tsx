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
import type { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface CourseExportModalProps {
  onClose: () => void;
  courses: TTrainingCourse[];
}

function getCourseExportColumns(t: (key: string) => string): ExportColumn[] {
  return [
    { key: 'name', header: t('courseExport.columns.name') },
    {
      key: 'start_date',
      header: t('courseExport.columns.startDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'end_date',
      header: t('courseExport.columns.endDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'branch',
      header: t('courseExport.columns.branch'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'instructor',
      header: t('courseExport.columns.instructor'),
      formatter: (val: any) =>
        val ? [val.first_name, val.last_name].filter(Boolean).join(' ') : '',
    },
    {
      key: 'max_participants',
      header: t('courseExport.columns.maxParticipants'),
    },
    {
      key: 'students',
      header: t('courseExport.columns.participantCount'),
      formatter: (val: any) => (Array.isArray(val) ? String(val.length) : '0'),
    },
    {
      key: 'lessons',
      header: t('courseExport.columns.lessonCount'),
      formatter: (val: any) => (Array.isArray(val) ? String(val.length) : '0'),
    },
    {
      key: 'classes',
      header: t('courseExport.columns.classes'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    { key: 'status', header: t('courseExport.columns.status') },
    {
      key: 'created_at',
      header: t('courseExport.columns.createdAt'),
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
    labelKey: 'courseExport.formats.csv',
    descKey: 'courseExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'courseExport.formats.excel',
    descKey: 'courseExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'courseExport.formats.json',
    descKey: 'courseExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'courseExport.formats.pdf',
    descKey: 'courseExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function CourseExportModal({
  onClose,
  courses,
}: CourseExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getCourseExportColumns(t);
    exportData(selectedFormat, {
      filename: 'kurse',
      title: t('courseExport.title'),
      columns,
      data: courses,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('courseExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('courseExport.subtitle', { count: courses.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('courseExport.selectFormat')}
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
          {t('courseExport.export')}
        </Button>
      </div>
    </div>
  );
}
