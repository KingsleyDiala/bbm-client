'use client';

import React, { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';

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
import { DateValue, RangeValue } from '@heroui/react';
import { QUERY_KEYS } from '@/config/query-config';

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
  limitFilters?: boolean;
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
  ...props
}: FilterElementProps) {
  const tuvStore = useTuvStore();

  const tuvOptions: { value: string; name: string; label: React.ReactNode }[] =
    tuvStore.tuvs.map((tuv) => ({
      value: tuv.id,
      name: tuv.name,
      label: getStatusBadge(tuv.name),
    }));

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    QUERY_KEYS.FILTER_DATA,
    async () => {
      const branches = await tuvApi.getAll();
      return {
        branches,
      };
    },
    {
      onError: () => {
        toast.error('Fehler beim Laden der Daten');
      },
      onSuccess: (data: TData) => {
        tuvStore.setTuvs(data.branches.data ?? []);
      },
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

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          {/* Test date */}
          <DateRangePicker
            aria-label="Prüfungsdatum"
            label="Prüfungsdatum"
            labelPlacement="outside-left"
            onChange={(date) => {
              updateFilter('date', [date?.start, date?.end], 'date');
            }}
            value={defaultDate as any}
            visibleMonths={2}
            className="min-w-[200px] max-w-[350px]"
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
            className="w-full min-w-[200px] max-w-[250px]"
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
            className="w-full min-w-[200px] max-w-[250px]"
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
            className="w-[400px]"
          />
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              Zurücksetzen
            </Button>
          ) : null}
        </>
      );
    }
    return (
      <>
        {/* Test date */}
        <DateRangePicker
          aria-label="Anmeldedatum"
          onChange={(date) => {
            updateFilter('date', [date?.start, date?.end], 'date');
          }}
          value={defaultDate as any}
          visibleMonths={2}
          className=" w-full min-w-[250px]"
          label="Anmeldedatum"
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
          className="w-full"
          label="Prüfungsort"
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
          className="w-full"
          label="Prüfungsart"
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
          className="w-full min-w-[300px]"
          label="Status"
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
  };

  return <>{renderFilters()}</>;
}
