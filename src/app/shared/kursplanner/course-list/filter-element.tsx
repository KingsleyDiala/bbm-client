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
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import { getSelectOptions } from '@/utils/format-select-options';
import { useQuery } from 'react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import { QUERY_KEYS } from '@/config/query-config';

registerLocale('de', de);
registerLocale('en', en);

export const statusOptions = [
  {
    value: 'ABGESCHLOSSEN',
    name: 'Abgeschlossen',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Abgeschlossen</Text>
      </div>
    ),
  },
  {
    value: 'DEMNAECHST',
    name: 'Demnächst',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Demnächst</Text>
      </div>
    ),
  },
  {
    value: 'ABGESAGT',
    name: 'Abgesagt',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Abgesagt</Text>
      </div>
    ),
  },
  {
    value: 'ARCHIVIERT',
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
  limitFilters?: boolean;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  ...props
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const branchStore = useBranchStore();

  const apiRequest = useQuery(QUERY_KEYS.BRANCHES, {
    queryFn: () => branchApi.getAll(),
    onSuccess: (data) => branchStore.setBranches(data.data),
    onError: () =>
      toast.error('Fehler beim Laden von Filialen! Versuch es noch einmal.'),
  });

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['date'].value[0] as DateValue,
      end: filters['date'].value[1] as DateValue,
    };
  }, [filters]);

  const branchOptions = React.useMemo(() => {
    return getSelectOptions(
      branchStore.branches.filter((x) => x.is_active),
      'name',
      'id'
    );
  }, [branchStore.branches]);

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          <DateRangePicker
            aria-label="Kursdatum"
            onChange={(date) => {
              updateFilter('date', [date?.start, date?.end], 'date');
            }}
            value={defaultDate}
            visibleMonths={2}
            className="w-[250px]"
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
            className="w-[250px]"
            onChange={(value) => {
              updateFilter('status', value as any[], 'string');
            }}
            placeholder="Status auswählen"
          />
          <Select
            isLoading={apiRequest.isLoading}
            name="branch-filter"
            aria-label="branch-filter"
            options={branchOptions}
            withCheckBox
            withChips
            value={filters['branch'].value}
            selectedKeys={filters['branch'].value}
            returnType="array"
            selectionMode="multiple"
            className="w-[300px]"
            onChange={(value) => {
              updateFilter('branch', value as any[], 'string');
            }}
            {...(isMediumScreen && {
              label: 'Filiale',
              labelClassName: 'font-medium text-gray-700',
            })}
            placeholder="Filiale auswählen"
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
        <DateRangePicker
          aria-label="Kursdatum"
          onChange={(date) => {
            updateFilter('date', [date?.start, date?.end], 'date');
          }}
          value={defaultDate}
          visibleMonths={2}
          className="w-full"
          label="Kursdatum"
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
          className="w-full"
          label="Status"
          onChange={(value) => {
            updateFilter('status', value as any[], 'string');
          }}
          placeholder="Status auswählen"
        />
        <Select
          isLoading={apiRequest.isLoading}
          name="branch-filter"
          aria-label="branch-filter"
          options={branchOptions}
          withCheckBox
          withChips
          value={filters['branch'].value}
          selectedKeys={filters['branch'].value}
          returnType="array"
          selectionMode="multiple"
          className="w-full"
          label="Filiale"
          onChange={(value) => {
            updateFilter('branch', value as any[], 'string');
          }}
          placeholder="Filiale auswählen"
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
