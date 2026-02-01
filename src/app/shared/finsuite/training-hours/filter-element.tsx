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
import { useQuery } from '@tanstack/react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import {
  DrivingAppointmentTypes,
  TInstructor,
  TrainingTestAppointmentTypes,
} from 'store/fs-manager/types';
import useInstructorStore from 'store/fs-manager/instructors';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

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
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    classStore.setClasses(data.classes.data ?? []);
    instructorStore.setInstructor(data.instructors.data ?? []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    showError(t('errors.loadingData' as any), { title: t('error') });
  };

  // Use Query to await al api branches and classes
  const filterDataQuery = useQuery({
    queryKey: [QUERY_KEYS.FILTER_DATA],
    queryFn: async () => {
      const classes = await classApi.getAll();
      const instructors = await instructorApi.getAll();
      return {
        classes,
        instructors,
      };
    },
    enabled: false,
  });

  // Handle success effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.data) {
      onSuccessfulApiCall(filterDataQuery.data);
    }
  }, [filterDataQuery.data]);

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.error) {
      onErrorApiCall();
    }
  }, [filterDataQuery.error]);

  const { refetch } = filterDataQuery;

  const statusOptions: SelectOption[] = [
    { name: t('active'), value: 'AKTIV', label: t('active') },
    { name: t('archived'), value: 'ARCHIVIERT', label: t('archived') },
  ];

  // Get the classes from the class store and map them to the class options
  const classOptions: SelectOption[] = classStore.classes
    .filter((item) => item.is_active) // Keep only active classes
    .map((item) => ({
      value: item.id,
      name: item.name,
      label: item.name,
    }));

  // Get the training type options with proper localization
  const trainingTypeOption: SelectOption[] = Object.entries({
    Theory: TrainingTestAppointmentTypes.Theory,
    ...DrivingAppointmentTypes,
  }).map(([key, value]) => ({
    value: value,
    name: t(`trainingTypes.${key}` as any),
    label: t(`trainingTypes.${key}` as any),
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
        placeholder={t('table.filters.selectClass' as any)}
        aria-label="class-select-filter"
        options={classOptions}
        selectionMode="multiple"
        value={filters['class']?.value}
        selectedKeys={filters['class']?.value}
        onChange={(e) => updateFilter('class', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: t('table.class' as any),
          labelClassName: 'font-medium text-gray-700',
          className: 'w-ful',
        })}
      />

      {/* FILTER DATA BY TRAINING TYPE */}
      <Select
        withChips
        withCheckBox
        name="training-type"
        placeholder={t('table.filters.selectTrainingType' as any)}
        aria-label="training-type-select-filter"
        options={trainingTypeOption}
        selectionMode="multiple"
        value={filters['type']?.value}
        selectedKeys={filters['type']?.value}
        onChange={(e) => updateFilter('type', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: t('table.trainingType' as any),
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />

      {/* FILTER DATA BY STATUS */}
      <Select
        withChips
        withCheckBox
        name="status"
        placeholder={t('table.filters.selectStatus' as any)}
        aria-label="status-select-filter"
        options={statusOptions}
        selectionMode="multiple"
        value={filters['status']?.value}
        selectedKeys={filters['status']?.value}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
        className="w-fit min-w-[200px]"
        {...(isMediumScreen && {
          label: t('status'),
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
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
          {t('table.filters.reset' as any)}
        </Button>
      ) : null}
    </>
  );
}
