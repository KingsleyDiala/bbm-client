'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useQuery } from '@tanstack/react-query';
import vehicleApi from '@/data/api/fs-manager/vehicles-api';
import {
  getVehicleStatusOptions,
  getTransmissionOptions,
} from '@/app/(dashboard)/fs-manager/vehicles/create-edit/components/container';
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
  const { data: filterData } = useQuery({
    queryKey: ['VEHICLE_FILTER_DEPENDENCIES'],
    queryFn: async () => {
      const response = await vehicleApi.getFormDependencies();
      return response.data as { classes: any[]; instructors: any[] };
    },
    staleTime: 5 * 60 * 1000,
  });

  // Map camelCase option values to UPPER_SNAKE_CASE DB enum values
  const statusValueMap: Record<string, string> = {
    active: 'ACTIVE',
    inactive: 'INACTIVE',
    inMaintenance: 'IN_MAINTENANCE',
    outOfService: 'OUT_OF_SERVICE',
    reserved: 'RESERVED',
    waitingForApproval: 'AWAITING_APPROVAL',
    pendingMaintenance: 'PENDING_MAINTENANCE',
    damaged: 'DAMAGED',
    archived: 'ARCHIVED',
  };

  const statusOptions: SelectOption[] = getVehicleStatusOptions(t).map(
    (status) => ({
      name: status.name,
      value: statusValueMap[status.value] ?? status.value,
      label: status.name,
    })
  );

  // Get classes from the filter data
  const classOptions: MultiSelectOption[] = useMemo(
    () =>
      (filterData?.classes ?? []).map((item) => ({
        value: item.id,
        name: item.name,
        label: item.name,
        category: item.category,
      })),
    [filterData?.classes]
  );

  // Get instructors from the filter data
  const instructorOptions: MultiSelectOption[] = useMemo(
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
          <MultiSelect
            withChips
            withCheckbox
            withSection
            searchable
            multiple
            clearable
            placeholder={t('forms.placeholders.selectClass')}
            options={classOptions}
            value={(filters['class']?.value as string[]) ?? []}
            onChange={(values) =>
              updateFilter('class', values as string[], 'array')
            }
            className="w-fit min-w-[200px]"
            {...(isMediumScreen && {
              label: t('forms.labels.class'),
              labelClassName: 'font-medium text-gray-700',
              className: 'w-full',
            })}
          />
          {/* Transmission FILTER */}
          <Select
            withChips
            withCheckBox
            name="transmission"
            placeholder={t('forms.placeholders.selectTransmission')}
            aria-label="transmission-filter"
            options={transmissionOptions}
            selectionMode="multiple"
            value={filters['transmission']?.value}
            selectedKeys={filters['transmission']?.value}
            onChange={(e) => updateFilter('transmission', e as any[], 'array')}
            className="w-fit min-w-[200px]"
            {...(isMediumScreen && {
              label: t('forms.labels.transmission'),
              labelClassName: 'font-medium text-gray-700',
              className: 'w-full',
            })}
          />

          {/* FILTER DATA BY INSTRUCTOR */}
          <MultiSelect
            withChips
            withCheckbox
            searchable
            multiple
            clearable
            placeholder={t('forms.placeholders.selectInstructor')}
            options={instructorOptions}
            value={(filters['instructor']?.value as string[]) ?? []}
            onChange={(values) =>
              updateFilter('instructor', values as string[], 'array')
            }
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
            aria-label="status-filter"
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
        <MultiSelect
          withChips
          withCheckbox
          withSection
          searchable
          multiple
          clearable
          label={t('forms.labels.class')}
          placeholder={t('forms.placeholders.selectClass')}
          options={classOptions}
          value={(filters['class']?.value as string[]) ?? []}
          onChange={(values) =>
            updateFilter('class', values as string[], 'array')
          }
          className="w-full min-w-[200px]"
          disablePortal
        />
        {/* Transmission FILTER */}
        <Select
          withChips
          withCheckBox
          name="transmission"
          placeholder={t('forms.placeholders.selectTransmission')}
          aria-label="transmission-filter"
          options={transmissionOptions}
          selectionMode="multiple"
          value={filters['transmission']?.value}
          selectedKeys={filters['transmission']?.value}
          onChange={(e) => updateFilter('transmission', e as any[], 'array')}
          className="w-full min-w-[200px]"
          label={t('forms.labels.transmission')}
        />

        {/* FILTER DATA BY INSTRUCTOR */}
        <MultiSelect
          withChips
          withCheckbox
          searchable
          multiple
          clearable
          label={t('forms.labels.instructor')}
          placeholder={t('forms.placeholders.selectInstructor')}
          options={instructorOptions}
          value={(filters['instructor']?.value as string[]) ?? []}
          onChange={(values) =>
            updateFilter('instructor', values as string[], 'array')
          }
          className="w-full min-w-[200px]"
          disablePortal
        />

        {/* FILTER DATA BY STATUS */}
        <Select
          withChips
          withCheckBox
          name="status"
          placeholder={t('forms.placeholders.selectStatus')}
          aria-label="status-filter"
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
