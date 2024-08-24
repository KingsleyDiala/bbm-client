'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import DateFiled from '@/components/controlled-table/date-field';
import StatusField from '@/components/controlled-table/status-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import { useMedia } from '@/hooks/use-media';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';

registerLocale('de', de);
registerLocale('en', en);

const statusOptions = [
  {
    value: 'Abgeschlossen',
    name: 'Abgeschlossen',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Abgeschlossen</Text>
      </div>
    ),
  },
  {
    value: 'Demnächst',
    name: 'Demnächst',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Demnächst</Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  return (
    <>
      <DateFiled
        selected={getDateRangeStateValues(filters['startDate'][0])}
        startDate={getDateRangeStateValues(filters['startDate'][0])}
        endDate={getDateRangeStateValues(filters['startDate'][1])}
        onChange={(date: any) => {
          updateFilter('startDate', date, 'date');
        }}
        placeholderText="Startdatum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Startdatum',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
        locale={'de'}
      />
      <DateFiled
        selected={getDateRangeStateValues(filters['endDate'][0])}
        startDate={getDateRangeStateValues(filters['endDate'][0])}
        endDate={getDateRangeStateValues(filters['endDate'][1])}
        onChange={(date: any) => {
          updateFilter('endDate', date, 'date');
        }}
        placeholderText="Enddatum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Enddatum',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
        locale={'de'}
      />
      <StatusField
        options={statusOptions}
        value={filters['status']}
        onChange={(value: string) => {
          updateFilter('status', value, 'string');
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) =>
          statusOptions.find((option) => option?.value === selected)?.label ??
          selected
        }
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Status auswählen"
      />
      <Switch
        label="Archiviert anzeigen"
        className="col-span-full"
        checked={filters['showArchived'] === 'true'}
        onChange={(value) =>
          updateFilter('showArchived', `${value.target.checked}`, 'boolean')
        }
        switchClassName="dark:border-gray-400 "
        handlerClassName="dark:bg-gray-400"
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
