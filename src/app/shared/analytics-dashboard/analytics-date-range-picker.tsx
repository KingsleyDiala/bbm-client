'use client';

import React, { useState, useMemo } from 'react';
import Select, { type SelectOption } from '@/components/ui/select';
import DateRangePicker from '@/components/ui/date-range-picker';
import { useTranslations } from 'next-intl';
import {
  DATE_RANGE_PRESETS,
  getDateRangeFromPreset,
  type DateRangePreset,
} from '@/hooks/api/use-analytics';
import type { AnalyticsQueryParams } from '@/types/analytics';
import { parseDate, getLocalTimeZone } from '@internationalized/date';
import cn from '@/utils/class-names';

interface AnalyticsDateRangePickerProps {
  value: AnalyticsQueryParams;
  onChange: (params: AnalyticsQueryParams) => void;
  branches?: Array<{ id: string; name: string }>;
  showGranularity?: boolean;
  className?: string;
}

export default function AnalyticsDateRangePicker({
  value,
  onChange,
  branches,
  showGranularity = true,
  className,
}: AnalyticsDateRangePickerProps) {
  const t = useTranslations('analytics');
  const [selectedPreset, setSelectedPreset] = useState<DateRangePreset>(
    DATE_RANGE_PRESETS.LAST_30_DAYS
  );

  const presetOptions: SelectOption[] = useMemo(
    () => [
      {
        value: DATE_RANGE_PRESETS.LAST_7_DAYS,
        name: t('datePresets.last7Days'),
      },
      {
        value: DATE_RANGE_PRESETS.LAST_30_DAYS,
        name: t('datePresets.last30Days'),
      },
      {
        value: DATE_RANGE_PRESETS.THIS_MONTH,
        name: t('datePresets.thisMonth'),
      },
      {
        value: DATE_RANGE_PRESETS.LAST_MONTH,
        name: t('datePresets.lastMonth'),
      },
      {
        value: DATE_RANGE_PRESETS.LAST_3_MONTHS,
        name: t('datePresets.last3Months'),
      },
      { value: DATE_RANGE_PRESETS.THIS_YEAR, name: t('datePresets.thisYear') },
      { value: DATE_RANGE_PRESETS.CUSTOM, name: t('datePresets.custom') },
    ],
    [t]
  );

  const granularityOptions: SelectOption[] = useMemo(
    () => [
      { value: 'daily', name: t('filters.daily') },
      { value: 'weekly', name: t('filters.weekly') },
      { value: 'monthly', name: t('filters.monthly') },
    ],
    [t]
  );

  const branchOptions: SelectOption[] = useMemo(
    () => [
      { value: '', name: t('filters.allBranches') },
      ...(branches?.map((b) => ({ value: b.id, name: b.name })) || []),
    ],
    [branches, t]
  );

  const handlePresetChange = (option: SelectOption | null) => {
    if (!option) return;
    const preset = option.value as DateRangePreset;
    setSelectedPreset(preset);

    if (preset !== DATE_RANGE_PRESETS.CUSTOM) {
      const { start_date, end_date } = getDateRangeFromPreset(preset);
      onChange({
        ...value,
        start_date,
        end_date,
      });
    }
  };

  const handleDateRangeChange = (range: { start: any; end: any } | null) => {
    if (!range?.start || !range?.end) return;

    const startDate = range.start.toDate(getLocalTimeZone());
    const endDate = range.end.toDate(getLocalTimeZone());

    const formatDate = (date: Date) => date.toISOString().split('T')[0];

    setSelectedPreset(DATE_RANGE_PRESETS.CUSTOM);
    onChange({
      ...value,
      start_date: formatDate(startDate),
      end_date: formatDate(endDate),
    });
  };

  const handleGranularityChange = (option: SelectOption | null) => {
    if (!option) return;
    onChange({
      ...value,
      granularity: option.value as 'daily' | 'weekly' | 'monthly',
    });
  };

  const handleBranchChange = (option: SelectOption | null) => {
    const branchValue = option?.value;
    onChange({
      ...value,
      branch_id: branchValue ? String(branchValue) : undefined,
    });
  };

  // Convert string dates to DateValue for the DateRangePicker
  const dateRangeValue = useMemo(() => {
    try {
      return {
        start: parseDate(value.start_date),
        end: parseDate(value.end_date),
      };
    } catch {
      return undefined;
    }
  }, [value.start_date, value.end_date]);

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4',
        className
      )}
    >
      {/* Preset Selector */}
      <div className="min-w-[180px]">
        <Select
          color="primary"
          label={t('filters.dateRange')}
          options={presetOptions}
          value={presetOptions.find((o) => o.value === selectedPreset)}
          onChange={handlePresetChange}
        />
      </div>

      {/* Date Range Picker (shown when custom is selected or always for modification) */}
      <div className="min-w-[280px]">
        <DateRangePicker
          label={`${t('filters.startDate')} - ${t('filters.endDate')}`}
          value={dateRangeValue}
          onChange={handleDateRangeChange}
        />
      </div>

      {/* Branch Filter */}
      {branches && branches.length > 0 && (
        <div className="min-w-[180px]">
          <Select
            color="primary"
            label={t('filters.branch')}
            options={branchOptions}
            value={branchOptions.find(
              (o) => o.value === (value.branch_id || '')
            )}
            onChange={handleBranchChange}
          />
        </div>
      )}

      {/* Granularity Filter */}
      {showGranularity && (
        <div className="min-w-[160px]">
          <Select
            color="primary"
            label={t('filters.granularity')}
            options={granularityOptions}
            value={granularityOptions.find(
              (o) => o.value === value.granularity
            )}
            onChange={handleGranularityChange}
          />
        </div>
      )}
    </div>
  );
}
