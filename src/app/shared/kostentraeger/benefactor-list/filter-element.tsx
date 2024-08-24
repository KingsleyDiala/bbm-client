'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import StatusField from '@/components/controlled-table/status-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';

const statusOptions = [
  {
    value: 'Aktiv',
    name: 'Aktiv',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Aktiv</Text>
      </div>
    ),
  },
  {
    value: 'Archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge color="DEFAULT" renderAsDot />
        <Text className="ms-2 font-medium ">Archiviert</Text>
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
