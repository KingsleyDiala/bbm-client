'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import { Badge, Text } from 'rizzui';
import {
  CostEstimateStatus,
  CostEstimateType,
} from '@/data/api/helper/fahrschule/cost-estimate-data';

// ============================================================================
// TYPES
// ============================================================================

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  inDrawer?: boolean;
}

type StatusOption = { value: string; name: string; label: React.ReactNode };

// ============================================================================
// COMPONENT
// ============================================================================

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  inDrawer = false,
}: FilterElementProps) {
  const t = useTranslations('costEstimate');
  const tCommon = useTranslations('common');

  // Status options with badges
  const statusOptions: StatusOption[] = [
    {
      value: CostEstimateStatus.DRAFT,
      name: t('status.DRAFT'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('status.DRAFT')}
          </Text>
        </div>
      ),
    },
    {
      value: CostEstimateStatus.SENT,
      name: t('status.SENT'),
      label: (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-700">
            {t('status.SENT')}
          </Text>
        </div>
      ),
    },
    {
      value: CostEstimateStatus.EXPIRED,
      name: t('status.EXPIRED'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-700">
            {t('status.EXPIRED')}
          </Text>
        </div>
      ),
    },
  ];

  // Type options with badges
  const typeOptions: StatusOption[] = [
    {
      value: CostEstimateType.STUDENT,
      name: t('type.STUDENT'),
      label: (
        <Badge className="bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          {t('type.STUDENT')}
        </Badge>
      ),
    },
    {
      value: CostEstimateType.CUSTOM,
      name: t('type.CUSTOM'),
      label: (
        <Badge className="bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
          {t('type.CUSTOM')}
        </Badge>
      ),
    },
  ];

  // Date range values
  const createdAtValue = useMemo<RangeValue<DateValue>>(
    () => ({
      start: filters['created_at']?.value?.[0] as DateValue,
      end: filters['created_at']?.value?.[1] as DateValue,
    }),
    [filters]
  );

  // Common select props
  const selectProps = {
    withCheckBox: true,
    withChips: true,
    selectionMode: 'multiple' as const,
    className: 'min-w-[200px]',
    ...(inDrawer && {
      labelClassName: 'font-medium text-gray-700',
    }),
  };

  return (
    <>
      {/* Created Date Range Filter - positioned at left */}
      <DateRangePicker
        label={inDrawer ? t('filters.createdAt') : undefined}
        aria-label={t('filters.createdAt')}
        onChange={(date) =>
          updateFilter('created_at', [date?.start, date?.end], 'date')
        }
        value={createdAtValue as any}
        visibleMonths={2}
        className={inDrawer ? 'w-full' : 'min-w-[250px]'}
      />

      {/* Status Filter */}
      <Select
        {...selectProps}
        label={inDrawer ? t('filters.status') : undefined}
        placeholder={t('filters.selectStatus')}
        aria-label="status-filter"
        name="status-filter"
        options={statusOptions}
        value={filters['status']?.value ?? []}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
      />

      {/* Type Filter */}
      <Select
        {...selectProps}
        label={inDrawer ? t('filters.type') : undefined}
        placeholder={t('filters.selectType')}
        aria-label="type-filter"
        name="type-filter"
        options={typeOptions}
        value={filters['type']?.value ?? []}
        onChange={(e) => updateFilter('type', e as any[], 'array')}
      />

      {/* Reset Button */}
      {isFiltered && (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />
          {tCommon('actions.reset')}
        </Button>
      )}
    </>
  );
}
