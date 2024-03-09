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

registerLocale('de', de);
registerLocale('en', en);

const statusOptions = [
  {
    value: 'paid',
    name: 'Paid',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Abgeschlossen</Text>
      </div>
    ),
  },
  {
    value: 'pending',
    name: 'Pending',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Demnächst</Text>
      </div>
    ),
  },
  {
    value: 'overdue',
    name: 'Overdue',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Abgebrochen</Text>
      </div>
    ),
  },
  {
    value: 'draft',
    name: 'Draft',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (columnId: string, filterValue: string | any[]) => void;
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
        selected={getDateRangeStateValues(filters['createdAt'][0])}
        startDate={getDateRangeStateValues(filters['createdAt'][0])}
        endDate={getDateRangeStateValues(filters['createdAt'][1])}
        onChange={(date: any) => {
          updateFilter('createdAt', date);
        }}
        placeholderText="Startdatum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Startdatum',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
        locale={'de'}
        isClearable
      />
      <DateFiled
        selected={getDateRangeStateValues(filters['dueDate'][0])}
        startDate={getDateRangeStateValues(filters['dueDate'][0])}
        endDate={getDateRangeStateValues(filters['dueDate'][1])}
        onChange={(date: any) => {
          updateFilter('dueDate', date);
        }}
        placeholderText="Enddatum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Enddatum',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
        locale={'de'}
        isClearable
      />
      <StatusField
        options={statusOptions}
        value={filters['status']}
        onChange={(value: string) => {
          updateFilter('status', value);
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) =>
          statusOptions.find((option) => option.value === selected)?.label ??
          selected
        }
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Status auswählen"
      />
      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Löschen
        </Button>
      ) : null}
    </>
  );
}
