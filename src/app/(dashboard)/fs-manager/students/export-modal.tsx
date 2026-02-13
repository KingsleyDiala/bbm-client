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
import type { TStudent } from 'store/fs-manager/types';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface StudentExportModalProps {
  onClose: () => void;
  students: TStudent[];
}

function getStudentExportColumns(t: (key: string) => string): ExportColumn[] {
  return [
    { key: 'first_name', header: t('studentExport.columns.firstName') },
    { key: 'last_name', header: t('studentExport.columns.lastName') },
    { key: 'email', header: t('studentExport.columns.email') },
    { key: 'telephone', header: t('studentExport.columns.phone') },
    { key: 'address', header: t('studentExport.columns.address') },
    { key: 'postcode', header: t('studentExport.columns.postcode') },
    { key: 'city', header: t('studentExport.columns.city') },
    {
      key: 'birthday',
      header: t('studentExport.columns.birthday'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    { key: 'gender', header: t('studentExport.columns.gender') },
    {
      key: 'branch',
      header: t('studentExport.columns.branch'),
      formatter: (val: any) => val?.name ?? '',
    },
    {
      key: 'classes',
      header: t('studentExport.columns.classes'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    {
      key: 'driving_instructors',
      header: t('studentExport.columns.instructors'),
      formatter: (val: any) =>
        Array.isArray(val)
          ? val
              .map((i: any) => [i.first_name, i.last_name].filter(Boolean).join(' '))
              .join(', ')
          : '',
    },
    {
      key: 'balance',
      header: t('studentExport.columns.balance'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    { key: 'status', header: t('studentExport.columns.status') },
    {
      key: 'registration_date',
      header: t('studentExport.columns.registrationDate'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'created_at',
      header: t('studentExport.columns.createdAt'),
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
    labelKey: 'studentExport.formats.csv',
    descKey: 'studentExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'studentExport.formats.excel',
    descKey: 'studentExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'studentExport.formats.json',
    descKey: 'studentExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'studentExport.formats.pdf',
    descKey: 'studentExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function StudentExportModal({
  onClose,
  students,
}: StudentExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getStudentExportColumns(t);
    exportData(selectedFormat, {
      filename: 'fahrschueler',
      title: t('studentExport.title'),
      columns,
      data: students,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('studentExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('studentExport.subtitle', { count: students.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('studentExport.selectFormat')}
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
          {t('studentExport.export')}
        </Button>
      </div>
    </div>
  );
}
