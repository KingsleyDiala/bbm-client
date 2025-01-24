'use client';

import React, { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';

import { IFilterCriteria } from '@/hooks/use-table';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import { AxiosResponse } from 'axios';
import { TClass } from '@/data/api/helper/fahrschule/class';
import useClassStore from 'store/fs-manager/stammdaten/class-store';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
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
    value: 'Entwurf',
    name: 'Entwurf',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Entwurf</Text>
      </div>
    ),
  },
  {
    value: 'Inaktiv',
    name: 'Inaktiv',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Inaktiv</Text>
      </div>
    ),
  },
  {
    value: 'Archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  showArchive?: boolean;
  onShowArchive?: () => void;
  onHideArchive?: () => void;
  onBlendInArchive?: () => void;
  onBlendOutArchive?: () => void;
  isArchived?: string;
}

// FilterElement utility data types
type TData = {
  classes: AxiosResponse<TClass[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  // const isSmallScreen = useMedia('max-width: 1440px', false);

  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['createdAt']?.value[0] as DateValue,
      end: filters['createdAt']?.value[1] as DateValue,
    };
  }, [filters]);

  const classStore = useClassStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    classStore.setClasses(data.classes.data ?? []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    toast.error('Fehler beim Laden der Daten');
  };

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    'filter-data',
    async () => {
      const classes = await classApi.getAll();
      return {
        classes,
      };
    },
    {
      refetchOnWindowFocus: true,
      onError: onErrorApiCall,
      onSuccess: onSuccessfulApiCall,
      retry: 2,
      enabled: false,
    }
  );

  // Get the classes from the class store and map them to the class options
  const classOptions: SelectOption[] = classStore.classes.map((item) => ({
    value: item.id,
    name: item.name,
    label: item.name,
  }));

  useEffect(() => {
    if (!classStore.classes.length) {
      refetch();
    }
  }, []);

  return (
    <>
      {/* REGISTRATION DATE */}
      <DateRangePicker
        aria-label="Anmeldedatum"
        onChange={(date) => {
          updateFilter('createdAt', [date?.start, date?.end], 'date');
        }}
        value={defaultDate}
        visibleMonths={2}
        {...(isMediumScreen && {
          label: 'Anmeldedatum',
        })}
      />
      {/* FILTER DATA BY STATUS */}
      <Select
        withCheckBox
        name="status"
        placeholder="Status auswählen"
        aria-label="class-select-filter"
        options={statusOptions}
        selectionMode="multiple"
        value={filters['status']?.value}
        selectedKeys={filters['status']?.value}
        onChange={(e) => {
          updateFilter('status', e as any[], 'array');
        }}
        className="w-fit min-w-[200px]"
        withChips
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />

      {/* CLASS FILTER */}
      <Select
        withCheckBox
        name="classes"
        placeholder="Klasse auswählen"
        aria-label="class-select-filter"
        options={classOptions}
        selectionMode="multiple"
        value={filters['class']?.value}
        selectedKeys={filters['class']?.value}
        withChips
        onChange={(e) => updateFilter('class', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-ful',
        })}
      />

      {/* RESET BUTTON */}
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
