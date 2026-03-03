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
import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import {
  exportData,
  type ExportFormat,
  type ExportColumn,
} from '@/utils/export-data';
import { useCommonTranslation } from '@/hooks/use-translation';

interface BenefactorExportModalProps {
  onClose: () => void;
  benefactors: TBenefactor[];
}

function getBenefactorExportColumns(
  t: (key: any) => string
): ExportColumn[] {
  return [
    { key: 'name', header: t('benefactorExport.columns.name') },
    { key: 'email', header: t('benefactorExport.columns.email') },
    { key: 'telephone', header: t('benefactorExport.columns.phone') },
    {
      key: 'address',
      header: t('benefactorExport.columns.address'),
      formatter: (_: any, row: TBenefactor) =>
        [row.address, row.additional_address].filter(Boolean).join(', '),
    },
    { key: 'postcode', header: t('benefactorExport.columns.postcode') },
    { key: 'city', header: t('benefactorExport.columns.city') },
    {
      key: 'branches',
      header: t('benefactorExport.columns.branch'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((b: any) => b.name).join(', ') : '',
    },
    {
      key: 'payment_methods',
      header: t('benefactorExport.columns.paymentMethod'),
      formatter: (val: any) =>
        Array.isArray(val) ? val.map((pm: any) => pm.name).join(', ') : '',
    },
    { key: 'status', header: t('benefactorExport.columns.status') },
    {
      key: 'to_pay',
      header: t('benefactorExport.columns.toPay'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'paid',
      header: t('benefactorExport.columns.paid'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'balance',
      header: t('benefactorExport.columns.balance'),
      formatter: (val: any) =>
        val !== null && val !== undefined ? Number(val).toFixed(2) : '',
    },
    {
      key: 'contact_person',
      header: t('benefactorExport.columns.contactPerson'),
    },
    {
      key: 'company_registration',
      header: t('benefactorExport.columns.companyRegistration'),
    },
    {
      key: 'vat_number',
      header: t('benefactorExport.columns.vatNumber'),
    },
    {
      key: 'statement_email',
      header: t('benefactorExport.columns.statementEmail'),
    },
    {
      key: 'send_monthly_statements',
      header: t('benefactorExport.columns.sendMonthlyStatements'),
      formatter: (val: any) => (val ? 'Ja' : 'Nein'),
    },
    {
      key: 'created_at',
      header: t('benefactorExport.columns.createdAt'),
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
    labelKey: 'benefactorExport.formats.csv',
    descKey: 'benefactorExport.formats.csvDesc',
    icon: <PiFileCsvDuotone className="h-6 w-6 text-green-500" />,
  },
  {
    value: 'excel',
    labelKey: 'benefactorExport.formats.excel',
    descKey: 'benefactorExport.formats.excelDesc',
    icon: <PiFileXlsDuotone className="h-6 w-6 text-blue-500" />,
  },
  {
    value: 'json',
    labelKey: 'benefactorExport.formats.json',
    descKey: 'benefactorExport.formats.jsonDesc',
    icon: <PiBracketsCurlyDuotone className="h-6 w-6 text-orange-500" />,
  },
  {
    value: 'pdf',
    labelKey: 'benefactorExport.formats.pdf',
    descKey: 'benefactorExport.formats.pdfDesc',
    icon: <PiPrinterDuotone className="h-6 w-6 text-red-500" />,
  },
];

export default function BenefactorExportModal({
  onClose,
  benefactors,
}: BenefactorExportModalProps) {
  const { t } = useCommonTranslation();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('csv');

  const handleExport = () => {
    const columns = getBenefactorExportColumns(t);
    exportData(selectedFormat, {
      filename: 'kostentraeger',
      title: t('benefactorExport.title'),
      columns,
      data: benefactors,
      createdAtLabel: t('createdAt'),
    });
    onClose();
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mb-1">
        <Title as="h4" className="font-semibold">
          {t('benefactorExport.title')}
        </Title>
        <Text className="mt-1 text-gray-500">
          {t('benefactorExport.subtitle', { count: benefactors.length })}
        </Text>
      </div>

      <div>
        <Text className="mb-3 font-medium text-gray-700">
          {t('benefactorExport.selectFormat')}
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
          {t('benefactorExport.export')}
        </Button>
      </div>
    </div>
  );
}
