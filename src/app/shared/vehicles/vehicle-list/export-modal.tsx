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
import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface VehicleExportModalProps {
  onClose: () => void;
  vehicles: TVehicle[];
}

function getVehicleExportColumns(t: (key: any) => string): ExportColumn[] {
  return [
    { key: 'name', header: t('vehicleExport.columns.name') },
    { key: 'brand', header: t('vehicleExport.columns.brand') },
    { key: 'model', header: t('vehicleExport.columns.model') },
    { key: 'license_plate', header: t('vehicleExport.columns.licensePlate') },
    {
      key: 'transmission',
      header: t('vehicleExport.columns.transmission'),
      formatter: (val: any) => {
        const lower = (val as string)?.toLowerCase();
        if (lower === 'schaltung' || lower === 'manual')
          return t('vehicleTransmissions.manual');
        if (lower === 'automatik' || lower === 'automatic')
          return t('vehicleTransmissions.automatic');
        return val;
      },
    },
    {
      key: 'classes',
      header: t('vehicleExport.columns.classes'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((c: any) => c.name).join(', ') : '',
    },
    {
      key: 'driving_instructors',
      header: t('vehicleExport.columns.instructors'),
      formatter: (val: any) =>
        Array.isArray(val)
          ? val
              .map((i: any) =>
                [i.first_name, i.last_name].filter(Boolean).join(' ')
              )
              .join(', ')
          : '',
    },
    { key: 'year', header: t('vehicleExport.columns.year') },
    { key: 'color', header: t('vehicleExport.columns.color') },
    { key: 'status', header: t('vehicleExport.columns.status') },
    {
      key: 'created_at',
      header: t('vehicleExport.columns.createdAt'),
      formatter: (val: any) =>
        val ? new Date(val).toLocaleDateString('de-DE') : '',
    },
  ];
}

const formatOptions: {
  value: ExportFormat;
  labelKey: any;
  descKey: any;
  icon: React.ReactNode;
}[] = [
  {
    value: 'csv',
    labelKey: 'vehicleExport.formats.csv',
    descKey: 'vehicleExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'vehicleExport.formats.excel',
    descKey: 'vehicleExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'vehicleExport.formats.json',
    descKey: 'vehicleExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'vehicleExport.formats.pdf',
    descKey: 'vehicleExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function VehicleExportModal({
  onClose,
  vehicles,
}: VehicleExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getVehicleExportColumns(t);
    exportData(selectedFormat, {
      filename: 'fahrzeuge',
      title: t('vehicleExport.title'),
      columns,
      data: vehicles,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('vehicleExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('vehicleExport.subtitle', { count: vehicles.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('vehicleExport.selectFormat')}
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
          {t('vehicleExport.export')}
        </Button>
      </div>
    </div>
  );
}
