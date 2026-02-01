'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { Badge, Text } from 'rizzui';
import {
  RecurringScheduleStatus,
  RecurrenceFrequency,
  STATUS_COLORS,
  getStatusLabel,
  getFrequencyLabel,
} from '@/data/api/helper/standalone/recurring-data';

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
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');

  // Status options with badges
  const statusOptions: StatusOption[] = [
    {
      value: RecurringScheduleStatus.ACTIVE,
      name: getStatusLabel(RecurringScheduleStatus.ACTIVE),
      label: (
        <div className="flex items-center">
          <Badge
            variant="flat"
            color={STATUS_COLORS[RecurringScheduleStatus.ACTIVE]}
            renderAsDot
          />
          <Text className="ms-2 font-medium">
            {getStatusLabel(RecurringScheduleStatus.ACTIVE)}
          </Text>
        </div>
      ),
    },
    {
      value: RecurringScheduleStatus.PAUSED,
      name: getStatusLabel(RecurringScheduleStatus.PAUSED),
      label: (
        <div className="flex items-center">
          <Badge
            variant="flat"
            color={STATUS_COLORS[RecurringScheduleStatus.PAUSED]}
            renderAsDot
          />
          <Text className="ms-2 font-medium">
            {getStatusLabel(RecurringScheduleStatus.PAUSED)}
          </Text>
        </div>
      ),
    },
    {
      value: RecurringScheduleStatus.CANCELLED,
      name: getStatusLabel(RecurringScheduleStatus.CANCELLED),
      label: (
        <div className="flex items-center">
          <Badge
            variant="flat"
            color={STATUS_COLORS[RecurringScheduleStatus.CANCELLED]}
            renderAsDot
          />
          <Text className="ms-2 font-medium">
            {getStatusLabel(RecurringScheduleStatus.CANCELLED)}
          </Text>
        </div>
      ),
    },
    {
      value: RecurringScheduleStatus.COMPLETED,
      name: getStatusLabel(RecurringScheduleStatus.COMPLETED),
      label: (
        <div className="flex items-center">
          <Badge
            variant="flat"
            color={STATUS_COLORS[RecurringScheduleStatus.COMPLETED]}
            renderAsDot
          />
          <Text className="ms-2 font-medium">
            {getStatusLabel(RecurringScheduleStatus.COMPLETED)}
          </Text>
        </div>
      ),
    },
  ];

  // Frequency options
  const frequencyOptions: StatusOption[] = [
    {
      value: RecurrenceFrequency.WEEKLY,
      name: getFrequencyLabel(RecurrenceFrequency.WEEKLY),
      label: getFrequencyLabel(RecurrenceFrequency.WEEKLY),
    },
    {
      value: RecurrenceFrequency.BIWEEKLY,
      name: getFrequencyLabel(RecurrenceFrequency.BIWEEKLY),
      label: getFrequencyLabel(RecurrenceFrequency.BIWEEKLY),
    },
    {
      value: RecurrenceFrequency.MONTHLY,
      name: getFrequencyLabel(RecurrenceFrequency.MONTHLY),
      label: getFrequencyLabel(RecurrenceFrequency.MONTHLY),
    },
    {
      value: RecurrenceFrequency.QUARTERLY,
      name: getFrequencyLabel(RecurrenceFrequency.QUARTERLY),
      label: getFrequencyLabel(RecurrenceFrequency.QUARTERLY),
    },
    {
      value: RecurrenceFrequency.SEMI_ANNUALLY,
      name: getFrequencyLabel(RecurrenceFrequency.SEMI_ANNUALLY),
      label: getFrequencyLabel(RecurrenceFrequency.SEMI_ANNUALLY),
    },
    {
      value: RecurrenceFrequency.ANNUALLY,
      name: getFrequencyLabel(RecurrenceFrequency.ANNUALLY),
      label: getFrequencyLabel(RecurrenceFrequency.ANNUALLY),
    },
  ];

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
      {/* Status Filter */}
      <Select
        {...selectProps}
        label={inDrawer ? t('recurring.status') : undefined}
        placeholder={t('recurring.filters.selectStatus')}
        aria-label="status-filter"
        name="status-filter"
        options={statusOptions}
        value={filters['status']?.value ?? []}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
      />

      {/* Frequency Filter */}
      <Select
        {...selectProps}
        label={inDrawer ? t('recurring.frequency') : undefined}
        placeholder={t('recurring.filters.selectFrequency')}
        aria-label="frequency-filter"
        name="frequency-filter"
        options={frequencyOptions}
        value={filters['frequency']?.value ?? []}
        onChange={(e) => updateFilter('frequency', e as any[], 'array')}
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
