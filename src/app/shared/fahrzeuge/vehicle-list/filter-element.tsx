'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import {
  getVehicleStatusOptions,
  getTransmissionOptions,
} from '@/app/(dashboard)/fs-manager/fahrzeuge/create-edit/components/container';
import { useCommonTranslation } from '@/hooks/use-translation';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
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
  const { t } = useCommonTranslation();

  // Fetch filter data using the vehicle form dependencies endpoint
  // This endpoint only requires vehicle permissions (CREATE_VEHICLES or UPDATE_VEHICLES),
  // not instructor/class read permissions
  const { data: filterData } = useQuery(
    'VEHICLE_FILTER_DEPENDENCIES',
    async () => {
      const response = await vehicleApi.getFormDependencies();
      return response.data;
    },
    {
      onError: () => toast.error(t('toast.errors.loadError')),
      staleTime: 5 * 60 * 1000,
    }
  );

  const statusOptions: SelectOption[] = getVehicleStatusOptions(t).map(
    (status) => ({
      name: status.name,
      value: status.value,
      label: status.name,
    })
  );

  // Get classes from the filter data
  const classOptions: SelectOption[] = useMemo(
    () =>
      (filterData?.classes ?? []).map((item) => ({
        value: item.id,
        name: item.name,
        label: item.name,
      })),
    [filterData?.classes]
  );

  // Get instructors from the filter data
  const instructorOptions: SelectOption[] = useMemo(
    () =>
      (filterData?.instructors ?? []).map((item) => ({
        value: item.id,
        name: item.name,
        label: item.name,
      })),
    [filterData?.instructors]
  );

  // Car transmission options
  const transmissionOptions: SelectOption[] = getTransmissionOptions(t).map(
    (trans) => ({
      name: trans.name,
      value: trans.value,
      label: trans.name,
    })
  );

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          {/* CLASS FILTER */}
          <Select
            withChips
            withCheckBox
            name="classes"
            placeholder={t('forms.placeholders.selectClass')}
            aria-label="class-select-filter"
            options={classOptions}
            selectionMode="multiple"
            value={filters['class']?.value}
            selectedKeys={filters['class']?.value}
            onChange={(e) => updateFilter('class', e as any[], 'array')}
            className="w-fit min-w-[200px]"
            {...(isMediumScreen && {
              label: t('forms.labels.class'),
              labelClassName: 'font-medium text-gray-700',
              className: 'w-ful',
            })}
          />
          {/* Transmission FILTER */}
          <Select
            withChips
            withCheckBox
            name="transmission"
            placeholder={t('forms.placeholders.selectTransmission')}
            aria-label="class-select-filter"
            options={transmissionOptions}
            selectionMode="multiple"
            value={filters['transmission']?.value}
            selectedKeys={filters['transmission']?.value}
            onChange={(e) => updateFilter('transmission', e as any[], 'array')}
            className="w-fit min-w-[200px]"
            {...(isMediumScreen && {
              label: t('forms.labels.transmission'),
              labelClassName: 'font-medium text-gray-700',
              className: 'w-ful',
            })}
          />

          {/* FILTER DATA BY INSTRUCTOR */}
          <Select
            withChips
            withCheckBox
            name="instructor"
            placeholder={t('forms.placeholders.selectInstructor')}
            aria-label="class-select-filter"
            options={instructorOptions}
            selectionMode="multiple"
            value={filters['instructor']?.value}
            selectedKeys={filters['instructor']?.value}
            onChange={(e) => updateFilter('instructor', e as any[], 'array')}
            className="w-fit min-w-[200px]"
            {...(isMediumScreen && {
              label: t('forms.labels.instructor'),
              labelClassName: 'font-medium text-gray-700',
              className: 'w-full',
            })}
          />

          {/* FILTER DATA BY STATUS */}
          <Select
            withChips
            withCheckBox
            name="status"
            placeholder={t('forms.placeholders.selectStatus')}
            aria-label="class-select-filter"
            options={statusOptions}
            selectionMode="multiple"
            value={filters['status']?.value}
            selectedKeys={filters['status']?.value}
            onChange={(e) => updateFilter('status', e as any[], 'array')}
            className="w-fit min-w-[200px] max-w-[250px]"
          />
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              {t('button.reset')}
            </Button>
          ) : null}
        </>
      );
    }
    return (
      <>
        {/* CLASS FILTER */}
        <Select
          withChips
          withCheckBox
          name="classes"
          placeholder={t('forms.placeholders.selectClass')}
          aria-label="class-select-filter"
          options={classOptions}
          selectionMode="multiple"
          value={filters['class']?.value}
          selectedKeys={filters['class']?.value}
          onChange={(e) => updateFilter('class', e as any[], 'array')}
          className="w-full min-w-[200px]"
          label={t('forms.labels.class')}
        />
        {/* Transmission FILTER */}
        <Select
          withChips
          withCheckBox
          name="transmission"
          placeholder={t('forms.placeholders.selectTransmission')}
          aria-label="class-select-filter"
          options={transmissionOptions}
          selectionMode="multiple"
          value={filters['transmission']?.value}
          selectedKeys={filters['transmission']?.value}
          onChange={(e) => updateFilter('transmission', e as any[], 'array')}
          className="w-full min-w-[200px]"
          label={t('forms.labels.transmission')}
        />

        {/* FILTER DATA BY INSTRUCTOR */}
        <Select
          withChips
          withCheckBox
          name="instructor"
          placeholder={t('forms.placeholders.selectInstructor')}
          aria-label="class-select-filter"
          options={instructorOptions}
          selectionMode="multiple"
          value={filters['instructor']?.value}
          selectedKeys={filters['instructor']?.value}
          onChange={(e) => updateFilter('instructor', e as any[], 'array')}
          className="w-full min-w-[200px]"
          label={t('forms.labels.instructor')}
        />

        {/* FILTER DATA BY STATUS */}
        <Select
          withChips
          withCheckBox
          name="status"
          placeholder={t('forms.placeholders.selectStatus')}
          aria-label="class-select-filter"
          options={statusOptions}
          selectionMode="multiple"
          value={filters['status']?.value}
          selectedKeys={filters['status']?.value}
          onChange={(e) => updateFilter('status', e as any[], 'array')}
          className="w-full min-w-[200px]"
          label={t('forms.labels.status')}
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {t('button.reset')}
          </Button>
        ) : null}
      </>
    );
  };
  return <>{renderFilters()}</>;
}
