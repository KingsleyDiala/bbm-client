'use client';

import React, { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';
import {
  DrivingTestPlanStatus,
  TrainingTestType,
} from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import { getStatusBadge } from './columns';
import Select from '@/components/ui/select-dropdown';
import useTuvStore from 'store/fs-manager/stammdaten/tuv-store';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import toast from 'react-hot-toast';
import { AxiosResponse } from 'axios';
import { TTuv } from '@/data/api/helper/fahrschule/tuv';
import { useQuery } from 'react-query';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@nextui-org/react';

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

// FilterElement utility data types
type TData = {
  branches: AxiosResponse<TTuv[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  mediumScreen = '1860px',
}: FilterElementProps) {
  const isMediumScreen = useMedia(`(max-width: ${mediumScreen})`, false);
  const tuvStore = useTuvStore();

  const tuvOptions: { value: string; name: string; label: React.ReactNode }[] =
    tuvStore.tuvs.map((tuv) => ({
      value: tuv.id,
      name: tuv.name,
      label: getStatusBadge(tuv.name),
    }));

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    'filter-data',
    async () => {
      const branches = await tuvApi.getAll();
      return {
        branches,
      };
    },
    {
      refetchOnWindowFocus: true,
      onError: () => {
        toast.error('Fehler beim Laden der Daten');
      },
      onSuccess: (data: TData) => {
        tuvStore.setTuvs(data.branches.data ?? []);
      },
      retry: 2,
      enabled: false,
    }
  );

  useEffect(() => {
    if (!tuvStore.tuvs.length) {
      refetch();
    }
  }, []);

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['date']?.value[0] as DateValue,
      end: filters['date']?.value[1] as DateValue,
    };
  }, [filters]);

  return (
    <>
      {/* Test date */}
      <DateRangePicker
        aria-label="Anmeldedatum"
        onChange={(date) => {
          updateFilter('date', [date?.start, date?.end], 'date');
        }}
        value={defaultDate}
        visibleMonths={2}
        className=" min-w-[250px]"
        {...(isMediumScreen && {
          label: 'Anmeldedatum',
          className: 'w-full',
        })}
      />
      {/* Test center filter */}
      <Select
        withCheckBox
        withChips
        name="testCenter"
        placeholder="Prüfungsort auswählen"
        aria-label="status-select-filter"
        options={tuvOptions}
        selectionMode="multiple"
        value={filters['testCenter']?.value}
        selectedKeys={filters['testCenter']?.value}
        onChange={(e) => updateFilter('testCenter', e as any[], 'array')}
        className="w-fit min-w-[300px]"
        {...(isMediumScreen && {
          label: 'Prüfungsort',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />
      {/* Test type filter */}
      <Select
        withCheckBox
        withChips
        name="type"
        placeholder="Prüfungsart auswählen"
        aria-label="status-select-filter"
        options={testTypeOption}
        selectionMode="multiple"
        value={filters['type']?.value}
        selectedKeys={filters['type']?.value}
        onChange={(e) => updateFilter('type', e as any[], 'array')}
        className="w-fit min-w-[300px]"
        {...(isMediumScreen && {
          label: 'Prüfungsart',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />
      {/* Test status */}
      <Select
        withCheckBox
        withChips
        name="status"
        placeholder="Status auswählen"
        aria-label="status-select-filter"
        options={statusOptions}
        selectionMode="multiple"
        value={filters['status']?.value}
        selectedKeys={filters['status']?.value}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
        className="w-fit min-w-[300px]"
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />
      <Switch
        label="Archiviert anzeigen"
        className="col-span-full min-w-[200px]"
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
