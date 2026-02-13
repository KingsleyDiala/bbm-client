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
import type { TInstructor } from 'store/fs-manager/types';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface InstructorExportModalProps {
  onClose: () => void;
  instructors: TInstructor[];
}

function getInstructorExportColumns(
  t: (key: string) => string
): ExportColumn[] {
  return [
    { key: 'first_name', header: t('instructorExport.columns.firstName') },
    { key: 'last_name', header: t('instructorExport.columns.lastName') },
    { key: 'email', header: t('instructorExport.columns.email') },
    { key: 'telephone', header: t('instructorExport.columns.phone') },
    { key: 'address', header: t('instructorExport.columns.address') },
    { key: 'postcode', header: t('instructorExport.columns.postcode') },
    { key: 'city', header: t('instructorExport.columns.city') },
    {
      key: 'birthday',
      header: t('instructorExport.columns.birthday'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    { key: 'gender', header: t('instructorExport.columns.gender') },
    {
      key: 'classes',
      header: t('instructorExport.columns.classes'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    {
      key: 'vehicles',
      header: t('instructorExport.columns.vehicles'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((v: any) => v.name).join(', ') : '',
    },
    { key: 'status', header: t('instructorExport.columns.status') },
    {
      key: 'active_since',
      header: t('instructorExport.columns.activeSince'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
    {
      key: 'created_at',
      header: t('instructorExport.columns.createdAt'),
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
    labelKey: 'instructorExport.formats.csv',
    descKey: 'instructorExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'instructorExport.formats.excel',
    descKey: 'instructorExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'instructorExport.formats.json',
    descKey: 'instructorExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'instructorExport.formats.pdf',
    descKey: 'instructorExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function InstructorExportModal({
  onClose,
  instructors,
}: InstructorExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getInstructorExportColumns(t);
    exportData(selectedFormat, {
      filename: 'fahrlehrer',
      title: t('instructorExport.title'),
      columns,
      data: instructors,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('instructorExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('instructorExport.subtitle', { count: instructors.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('instructorExport.selectFormat')}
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
          {t('instructorExport.export')}
        </Button>
      </div>
    </div>
  );
}
