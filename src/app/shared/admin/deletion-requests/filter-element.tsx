'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import { useTranslations } from 'next-intl';

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean;
}

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  ...props
}: FilterElementProps) {
  const t = useTranslations('deletionRequests');
  const tCommon = useTranslations('common');

  const statusOptions = [
    {
      value: 'pending',
      name: t('status.pending'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.pending')}</Text>
        </div>
      ),
    },
    {
      value: 'approved',
      name: t('status.approved'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.approved')}</Text>
        </div>
      ),
    },
    {
      value: 'rejected',
      name: t('status.rejected'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.rejected')}</Text>
        </div>
      ),
    },
  ];

  const userTypeOptions = [
    {
      value: 'student',
      name: t('userType.student'),
      label: (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium">{t('userType.student')}</Text>
        </div>
      ),
    },
    {
      value: 'instructor',
      name: t('userType.instructor'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium">{t('userType.instructor')}</Text>
        </div>
      ),
    },
  ];

  const requestDateValue: RangeValue<DateValue> = useMemo(
    () => ({
      start: filters['requestDate']?.value[0] as DateValue,
      end: filters['requestDate']?.value[1] as DateValue,
    }),
    [filters]
  );

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          <Select
            withCheckBox
            name="status"
            placeholder={t('filter.statusPlaceholder')}
            aria-label="status-select-filter"
            options={statusOptions}
            selectionMode="multiple"
            value={filters['status']?.value}
            selectedKeys={filters['status']?.value}
            onChange={(e) => updateFilter('status', e as string[], 'array')}
            className="w-full min-w-[180px]"
            withChips
          />
          <Select
            withCheckBox
            name="userType"
            placeholder={t('filter.userTypePlaceholder')}
            aria-label="user-type-select-filter"
            options={userTypeOptions}
            selectionMode="multiple"
            value={filters['userType']?.value}
            selectedKeys={filters['userType']?.value}
            onChange={(e) => updateFilter('userType', e as string[], 'array')}
            className="w-full min-w-[180px]"
            withChips
          />
          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              {tCommon('button.reset')}
            </Button>
          ) : null}
        </>
      );
    }

    return (
      <>
        {/* Status filter */}
        <Select
          withCheckBox
          name="status"
          placeholder={t('filter.statusPlaceholder')}
          label={t('columns.status')}
          aria-label="status-select-filter"
          options={statusOptions}
          selectionMode="multiple"
          value={filters['status']?.value}
          selectedKeys={filters['status']?.value}
          onChange={(e) => updateFilter('status', e as string[], 'array')}
          className="w-full min-w-[180px]"
          withChips
        />
        {/* User type filter */}
        <Select
          withCheckBox
          name="userType"
          placeholder={t('filter.userTypePlaceholder')}
          label={t('columns.type')}
          aria-label="user-type-select-filter"
          options={userTypeOptions}
          selectionMode="multiple"
          value={filters['userType']?.value}
          selectedKeys={filters['userType']?.value}
          onChange={(e) => updateFilter('userType', e as string[], 'array')}
          className="w-full min-w-[180px]"
          withChips
        />
        {/* Request date filter */}
        <DateRangePicker
          aria-label={t('filter.requestDateLabel')}
          label={t('filter.requestDateLabel')}
          onChange={(date) => {
            updateFilter('requestDate', [date?.start, date?.end], 'date');
          }}
          value={requestDateValue as any}
          visibleMonths={2}
          className="w-full min-w-[250px]"
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {tCommon('button.reset')}
          </Button>
        ) : null}
      </>
    );
  };

  return <>{renderFilters()}</>;
}
