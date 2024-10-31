'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import StatusField from '@/components/controlled-table/status-field';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';
import {
  DrivingTestPlanStatus,
  TrainingTestType,
} from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import { getStatusBadge } from './columns';
import DateFiled from '@/components/controlled-table/date-field';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import ExamTypeFilter from './exam-type-filter';

const statusOption = Object.values(DrivingTestPlanStatus).map((item) => ({
  name: item,
  value: item,
}));

const testTypeOption = Object.values(TrainingTestType).map((item) => ({
  name: item,
  value: item,
}));

const statusOptions: { value: string; name: string; label: React.ReactNode }[] =
  statusOption.map((status) => ({
    value: status.value as string,
    name: status.name as string,
    label: getStatusBadge(status.name),
  }));

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  mediumScreen?: string;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  mediumScreen = '1860px',
}: FilterElementProps) {
  const isMediumScreen = useMedia(`(max-width: ${mediumScreen})`, false);
  return (
    <>
      <DateFiled
        selected={getDateRangeStateValues(filters['date']?.value[0])}
        startDate={getDateRangeStateValues(filters['date']?.value[0])}
        endDate={getDateRangeStateValues(filters['date']?.value[1])}
        onChange={(date: any) => updateFilter('date', date, 'date')}
        placeholderText="Zeitraum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Prüfungsdatum von bis',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      <ExamTypeFilter
        options={testTypeOption}
        value={filters['examType']?.value}
        onChange={(value: string) => {
          updateFilter('type', value, 'string');
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) => selected}
        {...(isMediumScreen && {
          label: 'Prüfungsart',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Prüfungsart auswählen"
      />
      <StatusField
        options={statusOptions}
        value={filters['status']?.value}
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
        checked={filters['showArchived'].value}
        onChange={(value) => {
          updateFilter('showArchived', value.target.checked, 'boolean');
        }}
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
