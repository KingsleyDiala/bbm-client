'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { IFilterCriteria } from '@/hooks/use-table';
import { useTranslations } from 'next-intl';
import { TClass } from '@/data/api/helper/fahrschule/class';
import MultiSelect from '@/components/ui/multi-select';
import SelectDropdown from '@/components/ui/select-dropdown';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  classes: TClass[];
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  classes,
}: FilterElementProps) {
  const t = useTranslations('forms');
  const tCommon = useTranslations('common');

  // Credit type options
  const creditTypeOptions = [
    {
      value: 'REDUCE_HOURS',
      name: t('creditRules.creditTypes.reduceHours'),
    },
    {
      value: 'REDUCE_PERCENT',
      name: t('creditRules.creditTypes.reducePercent'),
    },
    {
      value: 'WAIVE',
      name: t('creditRules.creditTypes.waive'),
    },
  ];

  // Training type options
  const trainingTypeOptions = [
    { value: 'THEORY', name: t('creditRules.trainingTypes.theory') },
    { value: 'PRACTICAL', name: t('creditRules.trainingTypes.practical') },
    { value: 'SIMULATOR', name: t('creditRules.trainingTypes.simulator') },
    {
      value: 'SPECIAL_HIGHWAY',
      name: t('creditRules.trainingTypes.specialHighway'),
    },
    {
      value: 'SPECIAL_RURAL',
      name: t('creditRules.trainingTypes.specialRural'),
    },
    {
      value: 'SPECIAL_NIGHT',
      name: t('creditRules.trainingTypes.specialNight'),
    },
    {
      value: 'BASIC_DRIVING_TASK',
      name: t('creditRules.trainingTypes.basicDrivingTask'),
    },
    {
      value: 'PRACTICE_TYPE1',
      name: t('creditRules.trainingTypes.practiceType1'),
    },
    {
      value: 'PRACTICE_TYPE2',
      name: t('creditRules.trainingTypes.practiceType2'),
    },
    {
      value: 'MANUAL_TRANSMISSION',
      name: t('creditRules.trainingTypes.manualTransmission'),
    },
    {
      value: 'MANUAL_COMPETENCY',
      name: t('creditRules.trainingTypes.manualCompetency'),
    },
    { value: 'OBSERVATION', name: t('creditRules.trainingTypes.observation') },
    {
      value: 'PRACTICAL_EXERCISE',
      name: t('creditRules.trainingTypes.practicalExercise'),
    },
  ];

  // Status options
  const statusOptions = [
    {
      value: 'active',
      name: tCommon('active'),
    },
    {
      value: 'inactive',
      name: tCommon('inactive'),
    },
  ];

  // Class options for source/target filtering with categories (only active classes)
  const classOptions = useMemo(
    () =>
      classes
        .filter((c) => c.is_active)
        .map((c) => ({
          value: c.id,
          name: c.name,
          label: c.name,
          category: c.category || tCommon('uncategorized'),
        })),
    [classes, tCommon]
  );

  return (
    <>
      <SelectDropdown
        name="training_type"
        options={trainingTypeOptions}
        value={filters['training_type']?.value || ''}
        onChange={(value) => {
          updateFilter('training_type', value as string, 'string');
        }}
        placeholder={t('creditRules.filters.trainingType')}
        returnType="string"
        selectionMode="single"
        className="min-w-[280px]"
      />
      <SelectDropdown
        name="credit_type"
        options={creditTypeOptions}
        value={filters['credit_type']?.value || ''}
        onChange={(value) => {
          updateFilter('credit_type', value as string, 'string');
        }}
        placeholder={t('creditRules.filters.creditType')}
        returnType="string"
        selectionMode="single"
        className="min-w-[280px]"
      />
      <SelectDropdown
        name="is_active"
        options={statusOptions}
        value={filters['is_active']?.value || ''}
        onChange={(value) => {
          updateFilter('is_active', value as string, 'string');
        }}
        placeholder={t('creditRules.filters.status')}
        returnType="string"
        selectionMode="single"
        className="min-w-[150px]"
      />
      <MultiSelect
        options={classOptions}
        value={filters['source_class_id']?.value || []}
        onChange={(values) => {
          updateFilter('source_class_id', values as string[], 'array');
        }}
        placeholder={t('creditRules.filters.sourceClass')}
        searchable
        withSection
        className="min-w-[180px]"
      />
      <MultiSelect
        options={classOptions}
        value={filters['target_class_id']?.value || []}
        onChange={(values) => {
          updateFilter('target_class_id', values as string[], 'array');
        }}
        placeholder={t('creditRules.filters.targetClass')}
        searchable
        withSection
        className="min-w-[180px]"
      />
      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
          {tCommon('actions.reset')}
        </Button>
      ) : null}
    </>
  );
}
