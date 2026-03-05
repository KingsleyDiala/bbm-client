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
import type { LeaveRequest } from '@/data/api/helper/fahrschule/leave-request';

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
  leaveRequests?: LeaveRequest[];
}

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  leaveRequests = [],
  ...props
}: FilterElementProps) {
  const t = useTranslations('leaveRequests');
  const tCommon = useTranslations('common');

  const statusOptions = [
    {
      value: 'PENDING',
      name: t('status.PENDING'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.PENDING')}</Text>
        </div>
      ),
    },
    {
      value: 'APPROVED',
      name: t('status.APPROVED'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.APPROVED')}</Text>
        </div>
      ),
    },
    {
      value: 'REJECTED',
      name: t('status.REJECTED'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.REJECTED')}</Text>
        </div>
      ),
    },
    {
      value: 'CANCELLED',
      name: t('status.CANCELLED'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium">{t('status.CANCELLED')}</Text>
        </div>
      ),
    },
  ];

  const leaveTypeOptions = [
    {
      value: 'VACATION',
      name: t('leaveType.VACATION'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium">{t('leaveType.VACATION')}</Text>
        </div>
      ),
    },
    {
      value: 'SICK_LEAVE',
      name: t('leaveType.SICK_LEAVE'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium">{t('leaveType.SICK_LEAVE')}</Text>
        </div>
      ),
    },
    {
      value: 'PERSONAL_DAY',
      name: t('leaveType.PERSONAL_DAY'),
      label: (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium">
            {t('leaveType.PERSONAL_DAY')}
          </Text>
        </div>
      ),
    },
    {
      value: 'TRAINING',
      name: t('leaveType.TRAINING'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium">{t('leaveType.TRAINING')}</Text>
        </div>
      ),
    },
    {
      value: 'OTHER',
      name: t('leaveType.OTHER'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium">{t('leaveType.OTHER')}</Text>
        </div>
      ),
    },
  ];

  // Derive unique instructor options from leave request data
  const instructorOptions = useMemo(() => {
    const seen = new Set<string>();
    return leaveRequests
      .filter((lr) => {
        if (!lr.instructor || seen.has(lr.instructor_id)) return false;
        seen.add(lr.instructor_id);
        return true;
      })
      .map((lr) => ({
        value: lr.instructor_id,
        name: `${lr.instructor.first_name} ${lr.instructor.last_name}`,
        label: `${lr.instructor.first_name} ${lr.instructor.last_name}`,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [leaveRequests]);

  // Derive unique approver options from leave request data
  const approverOptions = useMemo(() => {
    const seen = new Set<string>();
    return leaveRequests
      .filter((lr) => {
        if (!lr.reviewer_id || !lr.reviewer?.name || seen.has(lr.reviewer_id))
          return false;
        seen.add(lr.reviewer_id);
        return true;
      })
      .map((lr) => ({
        value: lr.reviewer_id!,
        name: lr.reviewer!.name,
        label: lr.reviewer!.name,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [leaveRequests]);

  // Date range values for date pickers
  const requestDateValue: RangeValue<DateValue> = useMemo(
    () => ({
      start: filters['requestDate']?.value[0] as DateValue,
      end: filters['requestDate']?.value[1] as DateValue,
    }),
    [filters]
  );

  const dateRangeValue: RangeValue<DateValue> = useMemo(
    () => ({
      start: filters['dateRange']?.value[0] as DateValue,
      end: filters['dateRange']?.value[1] as DateValue,
    }),
    [filters]
  );

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          <Select
            withCheckBox
            name="instructor"
            placeholder={t('filter.instructorPlaceholder')}
            aria-label="instructor-select-filter"
            options={instructorOptions}
            selectionMode="multiple"
            value={filters['instructor']?.value}
            selectedKeys={filters['instructor']?.value}
            onChange={(e) => updateFilter('instructor', e as string[], 'array')}
            className="w-full min-w-[250px]"
            withChips
          />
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
            name="leaveType"
            placeholder={t('filter.leaveTypePlaceholder')}
            aria-label="leave-type-select-filter"
            options={leaveTypeOptions}
            selectionMode="multiple"
            value={filters['leaveType']?.value}
            selectedKeys={filters['leaveType']?.value}
            onChange={(e) => updateFilter('leaveType', e as string[], 'array')}
            className="w-full min-w-[230px]"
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
        {/* Instructor filter */}
        <Select
          withCheckBox
          name="instructor"
          placeholder={t('filter.instructorPlaceholder')}
          label={t('columns.instructor')}
          aria-label="instructor-select-filter"
          options={instructorOptions}
          selectionMode="multiple"
          value={filters['instructor']?.value}
          selectedKeys={filters['instructor']?.value}
          onChange={(e) => updateFilter('instructor', e as string[], 'array')}
          className="w-full min-w-[180px]"
          withChips
        />
        {/* Approver filter */}
        <Select
          withCheckBox
          name="approver"
          placeholder={t('filter.approverPlaceholder')}
          label={t('columns.resolvedBy')}
          aria-label="approver-select-filter"
          options={approverOptions}
          selectionMode="multiple"
          value={filters['approver']?.value}
          selectedKeys={filters['approver']?.value}
          onChange={(e) => updateFilter('approver', e as string[], 'array')}
          className="w-full min-w-[180px]"
          withChips
        />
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
        {/* Leave type filter */}
        <Select
          withCheckBox
          name="leaveType"
          placeholder={t('filter.leaveTypePlaceholder')}
          label={t('columns.leaveType')}
          aria-label="leave-type-select-filter"
          options={leaveTypeOptions}
          selectionMode="multiple"
          value={filters['leaveType']?.value}
          selectedKeys={filters['leaveType']?.value}
          onChange={(e) => updateFilter('leaveType', e as string[], 'array')}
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
        {/* Leave date range filter */}
        <DateRangePicker
          aria-label={t('filter.dateRangeLabel')}
          label={t('filter.dateRangeLabel')}
          onChange={(date) => {
            updateFilter('dateRange', [date?.start, date?.end], 'date');
          }}
          value={dateRangeValue as any}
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
