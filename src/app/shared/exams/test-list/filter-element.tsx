'use client';

import React, { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';

import { IFilterCriteria } from '@/hooks/use-table';
import {
  DrivingTestPlanStatus,
  TrainingTestType,
} from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';
import { getStatusBadge } from './columns';
import Select from '@/components/ui/select-dropdown';
import useTuvStore from 'store/fs-manager/master-data/tuv-store';
import tuvApi from '@/data/api/fs-manager/stammdaten/tuv-api';
import { AxiosResponse } from 'axios';
import { TTuv } from '@/data/api/helper/fahrschule/tuv';
import { useQuery } from '@tanstack/react-query';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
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
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();

  const statusOptions: {
    value: string;
    name: string;
    label: React.ReactNode;
  }[] = Object.values(DrivingTestPlanStatus).map((status) => ({
    value: status,
    name: status,
    label: getStatusBadge(status, t),
  }));

  const getExamTypeFilterLabel = (value: string): string => {
    const lower = value?.toLowerCase();
    if (lower === 'theory' || lower === 'theorie') {
      return t('examPlannerTable.examTypes.theory');
    }
    if (lower === 'practical' || lower === 'praxis') {
      return t('examPlannerTable.examTypes.practical');
    }
    return value;
  };

  const testTypeOptions = Object.values(TrainingTestType).map((item) => ({
    name: getExamTypeFilterLabel(item),
    value: item,
    label: getExamTypeFilterLabel(item),
  }));

  const tuvOptions: { value: string; name: string; label: React.ReactNode }[] =
    tuvStore.tuvs.map((tuv) => ({
      value: tuv.id,
      name: tuv.name,
      label: tuv.name,
    }));

  // Use Query to await al api branches and classes
  const filterDataQuery = useQuery({
    queryKey: [QUERY_KEYS.FILTER_DATA],
    queryFn: async () => {
      const branches = await tuvApi.getAll();
      return {
        branches,
      };
    },
    enabled: false,
  });

  // Handle success effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.data) {
      const data: TData = filterDataQuery.data;
      tuvStore.setTuvs(data.branches.data ?? []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterDataQuery.data]);

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.error) {
      showError(t('toast.errors.loadError'), { title: t('error') });
    }
  }, [filterDataQuery.error, t, showError]);

  const { refetch } = filterDataQuery;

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
            aria-label={t('filters.lessonDate') || 'Test Date'}
            onChange={(date) => {
              updateFilter('date', [date?.start, date?.end], 'date');
            }}
            value={defaultDate as any}
            visibleMonths={2}
            className="w-[280px]"
          />
          {/* Test status */}
          <Select
            withCheckBox
            withChips
            name="status"
            placeholder={t('filters.selectStatus') || 'Select status'}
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
            placeholder={
              t('forms.placeholders.selectTestCenter') || 'Select test center'
            }
            aria-label="test-center-select-filter"
            options={tuvOptions}
            selectionMode="multiple"
            value={filters['testCenter']?.value}
            selectedKeys={filters['testCenter']?.value}
            onChange={(e) => updateFilter('testCenter', e as any[], 'array')}
            className="w-full min-w-[300px]"
          />
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              {t('filters.reset') || 'Reset'}
            </Button>
          ) : null}
        </>
      );
    }
    return (
      <>
        {/* Test date */}
        <DateRangePicker
          aria-label={t('filters.lessonDate') || 'Test Date'}
          onChange={(date) => {
            updateFilter('date', [date?.start, date?.end], 'date');
          }}
          value={defaultDate as any}
          visibleMonths={2}
          className=" w-full min-w-[250px]"
          label={t('filters.lessonDate') || 'Test Date'}
        />
        {/* Test center filter */}
        <Select
          withCheckBox
          withChips
          name="testCenter"
          placeholder={
            t('forms.placeholders.selectTestCenter') || 'Select test center'
          }
          aria-label="status-select-filter"
          options={tuvOptions}
          selectionMode="multiple"
          value={filters['testCenter']?.value}
          selectedKeys={filters['testCenter']?.value}
          onChange={(e) => updateFilter('testCenter', e as any[], 'array')}
          className="w-full"
          label={t('forms.labels.testCenter') || 'Test Center'}
        />
        {/* Test type filter */}
        <Select
          withCheckBox
          withChips
          name="type"
          placeholder={
            t('forms.placeholders.selectTestType') || 'Select test type'
          }
          aria-label="status-select-filter"
          options={testTypeOptions}
          selectionMode="multiple"
          value={filters['type']?.value}
          selectedKeys={filters['type']?.value}
          onChange={(e) => updateFilter('type', e as any[], 'array')}
          className="w-full"
          label={t('forms.labels.testType') || 'Test Type'}
        />
        {/* Test status */}
        <Select
          withCheckBox
          withChips
          name="status"
          placeholder={t('filters.selectStatus') || 'Select status'}
          aria-label="status-select-filter"
          options={statusOptions}
          selectionMode="multiple"
          value={filters['status']?.value}
          selectedKeys={filters['status']?.value}
          onChange={(e) => updateFilter('status', e as any[], 'array')}
          className="w-full min-w-[300px]"
          label={t('status') || 'Status'}
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {t('filters.reset') || 'Reset'}
          </Button>
        ) : null}
      </>
    );
  };

  return <>{renderFilters()}</>;
}
