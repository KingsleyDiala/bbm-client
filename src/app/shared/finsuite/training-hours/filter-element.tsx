'use client';

import React, { useEffect } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import useClassStore from 'store/fs-manager/class-store';
import { AxiosResponse } from 'axios';
import { TClass } from '@/data/api/helper/fahrschule/class';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import {
  DrivingAppointmentTypes,
  TInstructor,
  TrainingTestAppointmentTypes,
} from 'store/fs-manager/types';
import useInstructorStore from 'store/fs-manager/instructors';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { QUERY_KEYS } from '@/config/query-config';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
};

// FilterElement utility data types
type TData = {
  classes: AxiosResponse<TClass[], any>;
  instructors: AxiosResponse<TInstructor[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const classStore = useClassStore();
  const instructorStore = useInstructorStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    classStore.setClasses(data.classes.data ?? []);
    instructorStore.setInstructor(data.instructors.data ?? []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    toast.error('Fehler beim Laden der Daten');
  };

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    QUERY_KEYS.FILTER_DATA,
    async () => {
      const classes = await classApi.getAll();
      const instructors = await instructorApi.getAll();
      return {
        classes,
        instructors,
      };
    },
    {
      onError: onErrorApiCall,
      onSuccess: onSuccessfulApiCall,
      enabled: false,
    }
  );

  const statusOptions: SelectOption[] = [
    { name: 'Aktiv', value: 'AKTIV', label: 'Aktiv' },
    { name: 'Archiviert', value: 'ARCHIVIERT', label: 'Archiviert' },
  ];

  // Get the classes from the class store and map them to the class options
  const classOptions: SelectOption[] = classStore.classes
    .filter((item) => item.is_active) // Keep only active classes
    .map((item) => ({
      value: item.id,
      name: item.name,
      label: item.name,
    }));

  // Get the instructor options form enum
  const trainingTypeOption: SelectOption[] = Object.values({
    Theory: TrainingTestAppointmentTypes.Theory,
    ...DrivingAppointmentTypes,
  }).map((item) => ({
    value: item,
    name: item,
    label: item,
  }));

  useEffect(() => {
    if (!classStore.classes.length) {
      refetch();
    }
  }, []);

  return (
    <>
      {/* CLASS FILTER */}
      <Select
        withChips
        withCheckBox
        name="classes"
        placeholder="Klasse auswählen"
        aria-label="class-select-filter"
        options={classOptions}
        selectionMode="multiple"
        value={filters['class']?.value}
        selectedKeys={filters['class']?.value}
        onChange={(e) => updateFilter('class', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-ful',
        })}
      />

      {/* FILTER DATA BY INSTRUCTOR */}
      <Select
        withChips
        withCheckBox
        name="Ausbildungsfahrt"
        placeholder="Ausbildungsfahrt auswählen"
        aria-label="class-select-filter"
        options={trainingTypeOption}
        selectionMode="multiple"
        value={filters['type']?.value}
        selectedKeys={filters['type']?.value}
        onChange={(e) => updateFilter('type', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: 'Ausbildungsfahrt',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />

      {/* FILTER DATA BY STATUS */}
      <Select
        withChips
        withCheckBox
        name="status"
        placeholder="Status auswählen"
        aria-label="class-select-filter"
        options={statusOptions}
        selectionMode="multiple"
        value={filters['status']?.value}
        selectedKeys={filters['status']?.value}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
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
