'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DateValue } from '@internationalized/date';
import { useMedia } from '@/hooks/use-media';
import de from 'date-fns/locale/de';
import en from 'date-fns/locale/en-US';
import { registerLocale } from 'react-datepicker';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { RangeValue } from '@heroui/react';

registerLocale('de', de);
registerLocale('en', en);

export const statusOptions = [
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
  {
    value: 'Abgesagt',
    name: 'Abgesagt',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Abgesagt</Text>
      </div>
    ),
  },
  {
    value: 'Archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Archiviert</Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | Date,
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

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['date'].value[0] as DateValue,
      end: filters['date'].value[1] as DateValue,
    };
  }, [filters]);

  return (
    <>
      <DateRangePicker
        aria-label="Kursdatum"
        onChange={(date) => {
          updateFilter('date', [date?.start, date?.end], 'date');
        }}
        value={defaultDate}
        visibleMonths={2}
        {...(isMediumScreen && {
          label: 'Kursdatum',
        })}
      />
      <Select
        name="status-filter"
        aria-label="status-filter"
        options={statusOptions}
        withCheckBox
        withChips
        value={filters['status'].value}
        selectedKeys={filters['status'].value}
        returnType="array"
        selectionMode="multiple"
        className=" min-w-[200px] max-w-[400px]"
        onChange={(value) => {
          updateFilter('status', value as any[], 'string');
        }}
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
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Zurücksetzen
        </Button>
      ) : null}
    </>
  );
}
