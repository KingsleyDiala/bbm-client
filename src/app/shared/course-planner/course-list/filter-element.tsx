'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DateValue } from '@internationalized/date';
import { useMedia } from '@/hooks/use-media';
import { de, enUS } from 'date-fns/locale';
import { registerLocale } from 'react-datepicker';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { RangeValue } from '@heroui/react';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { getSelectOptions } from '@/utils/format-select-options';
import { useQuery } from '@tanstack/react-query';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

registerLocale('de', de);
registerLocale('en', enUS);

const getStatusOptions = (t: any) => [
  {
    value: 'COMPLETED',
    name: t('courseStatus.completed'),
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {t('courseStatus.completed')}
        </Text>
      </div>
    ),
  },
  {
    value: 'UPCOMING',
    name: t('courseStatus.upcoming'),
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">
          {t('courseStatus.upcoming')}
        </Text>
      </div>
    ),
  },
  {
    value: 'CANCELLED',
    name: t('courseStatus.cancelled'),
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">
          {t('courseStatus.cancelled')}
        </Text>
      </div>
    ),
  },
  {
    value: 'ARCHIVED',
    name: t('courseStatus.archived'),
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">
          {t('courseStatus.archived')}
        </Text>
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
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();

  const statusOptions = useMemo(() => getStatusOptions(t), [t]);

  const apiRequest = useQuery({
    queryKey: [QUERY_KEYS.BRANCHES],
    queryFn: () => branchApi.getAll(),
  });

  // Update store when data is fetched
  React.useEffect(() => {
    if (apiRequest.data) {
      branchStore.setBranches(apiRequest.data.data);
    }
  }, [apiRequest.data]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle error
  React.useEffect(() => {
    if (apiRequest.isError) {
      showError(
        t('errors.loadingBranches') ||
          'Error loading branches! Please try again.',
        {
          title: t('error'),
        }
      );
    }
  }, [apiRequest.isError, t, showError]);

  // Set the date value — guard against null (initial filter state is [null, null])
  const defaultDate: RangeValue<DateValue> | undefined = useMemo(() => {
    const start = filters['date']?.value?.[0] as DateValue | null;
    const end = filters['date']?.value?.[1] as DateValue | null;
    if (!start || !end) return undefined;
    return { start, end };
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
            aria-label={t('filters.courseDate') || 'Course Date'}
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
            placeholder={t('filters.selectStatus') || 'Select status'}
          />
          <Select
            isLoading={apiRequest.isPending}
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
              label: t('filters.branch') || 'Branch',
              labelClassName: 'font-medium text-gray-700',
            })}
            placeholder={t('filters.selectBranch') || 'Select branch'}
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
        <DateRangePicker
          aria-label={t('filters.courseDate') || 'Course Date'}
          onChange={(date) => {
            updateFilter('date', [date?.start, date?.end], 'date');
          }}
          value={defaultDate}
          visibleMonths={2}
          className="w-full"
          label={t('filters.courseDate') || 'Course Date'}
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
          label={t('status') || 'Status'}
          onChange={(value) => {
            updateFilter('status', value as any[], 'string');
          }}
          placeholder={t('filters.selectStatus') || 'Select status'}
        />
        <Select
          isLoading={apiRequest.isPending}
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
          label={t('filters.branch') || 'Branch'}
          onChange={(value) => {
            updateFilter('branch', value as any[], 'string');
          }}
          placeholder={t('filters.selectBranch') || 'Select branch'}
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
