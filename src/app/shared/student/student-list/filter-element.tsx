'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import DateFiled from '@/components/controlled-table/date-field';
import PriceField from '@/components/controlled-table/price-field';
import StatusField from '@/components/controlled-table/status-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import { useMedia } from '@/hooks/use-media';

const statusOptions = [
  {
    value: 'aktiv',
    name: 'Aktiv',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Aktiv</Text>
      </div>
    ),
  },
  {
    value: 'entwurf',
    name: 'Entwurf',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Entwurf</Text>
      </div>
    ),
  },
  {
    value: 'inaktiv',
    name: 'Inaktiv',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Inaktiv</Text>
      </div>
    ),
  },
  {
    value: 'archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

const archiveOptions = [
  {
    value: 'einblenden',
    name: 'einblenden',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Einblenden</Text>
      </div>
    ),
  },
  {
    value: 'ausblenden',
    name: 'ausblenden',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Ausblenden</Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (columnId: string, filterValue: string | any[]) => void;
  handleReset: () => void;
  showArchive?: boolean;
  onShowArchive?: () => void;
  onHideArchive?: () => void;
  onBlendInArchive?: () => void;
  onBlendOutArchive?: () => void;
  archiveStatus?: string;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  onHideArchive,
  onShowArchive,
  onBlendInArchive,
  onBlendOutArchive,
  showArchive = false,
  archiveStatus,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const options = showArchive
    ? statusOptions
    : statusOptions.filter((option) => option.value !== 'archiviert');

  return (
    <>
      <PriceField
        value={filters['balance']}
        onChange={(data) => updateFilter('balance', data)}
      />
      <DateFiled
        selected={getDateRangeStateValues(filters['registration_date'][0])}
        startDate={getDateRangeStateValues(filters['registration_date'][0])}
        endDate={getDateRangeStateValues(filters['registration_date'][1])}
        onChange={(date: any) => updateFilter('registration_date', date)}
        placeholderText="Zeitraum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Anmeldedatum von bis',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      <StatusField
        options={archiveOptions}
        value={archiveStatus}
        onChange={(value: string) => {
          value.toLocaleLowerCase() === 'einblenden'
            ? onBlendInArchive?.()
            : onBlendOutArchive?.();
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string | []) =>
          statusOptions.find((option) => option.value === selected)?.label ??
          typeof selected === 'string'
            ? selected
            : selected.join(' - ')
        }
        {...(isMediumScreen && {
          label: 'Archiv',
          labelClassName: 'font-medium text-gray-700',
        })}
      />
      <StatusField
        options={options}
        value={filters['status']}
        onChange={(value: string) => {
          updateFilter('status', value);
          value.toLocaleLowerCase() === 'archiviert'
            ? onShowArchive?.()
            : onHideArchive?.();
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string | []) =>
          statusOptions.find((option) => option.value.toLocaleLowerCase() === selected)?.label ??
          typeof selected === 'string'
            ? selected
            : selected.join(' - ')
        }
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
        })}
      />

      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Zurücksetzen
        </Button>
      ) : null}
    </>
  );
}
