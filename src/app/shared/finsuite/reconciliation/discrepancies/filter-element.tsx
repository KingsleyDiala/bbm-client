'use client';

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import SelectDropdown from '@/components/ui/select-dropdown';
import { DatePicker } from '@/components/ui/datepicker';
import { PiTrashDuotone } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import {
  DiscrepancyEntityType,
  DiscrepancyType,
  DiscrepancyStatus,
} from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

type FilterElementProps = {
  isFiltered: boolean;
  filters: {
    entity_type?: { type: string; value: string[] };
    discrepancy_type?: { type: string; value: string[] };
    status?: { type: string; value: string[] };
    date_range?: { type: string; value: [Date | null, Date | null] };
  };
  updateFilter: (
    key: string,
    value: string[] | [Date | null, Date | null]
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean; // For inline display (horizontal, no labels)
};

// ============================================================================
// OPTIONS HELPERS
// ============================================================================

function getEntityTypeOptions(t: (key: string) => string) {
  return [
    { value: DiscrepancyEntityType.STUDENT, name: t('entityTypes.STUDENT') },
    {
      value: DiscrepancyEntityType.BENEFACTOR,
      name: t('entityTypes.BENEFACTOR'),
    },
    { value: DiscrepancyEntityType.INVOICE, name: t('entityTypes.INVOICE') },
    {
      value: DiscrepancyEntityType.APPOINTMENT,
      name: t('entityTypes.APPOINTMENT'),
    },
  ];
}

function getDiscrepancyTypeOptions(t: (key: string) => string) {
  return [
    {
      value: DiscrepancyType.BALANCE_MISMATCH,
      name: t('discrepancyTypes.BALANCE_MISMATCH'),
    },
    {
      value: DiscrepancyType.INVOICE_BALANCE_MISMATCH,
      name: t('discrepancyTypes.INVOICE_BALANCE_MISMATCH'),
    },
    {
      value: DiscrepancyType.APPOINTMENT_PRICE_ERROR,
      name: t('discrepancyTypes.APPOINTMENT_PRICE_ERROR'),
    },
    {
      value: DiscrepancyType.LEDGER_CHAIN_BROKEN,
      name: t('discrepancyTypes.LEDGER_CHAIN_BROKEN'),
    },
    {
      value: DiscrepancyType.MISSING_LEDGER_ENTRY,
      name: t('discrepancyTypes.MISSING_LEDGER_ENTRY'),
    },
    {
      value: DiscrepancyType.ORPHAN_LEDGER_ENTRY,
      name: t('discrepancyTypes.ORPHAN_LEDGER_ENTRY'),
    },
  ];
}

function getStatusOptions(t: (key: string) => string) {
  return [
    { value: DiscrepancyStatus.PENDING, name: t('status.PENDING') },
    { value: DiscrepancyStatus.UNDER_REVIEW, name: t('status.UNDER_REVIEW') },
    { value: DiscrepancyStatus.RESOLVED, name: t('status.RESOLVED') },
    { value: DiscrepancyStatus.ACKNOWLEDGED, name: t('status.ACKNOWLEDGED') },
    {
      value: DiscrepancyStatus.FALSE_POSITIVE,
      name: t('status.FALSE_POSITIVE'),
    },
  ];
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  limitFilters = false,
}: FilterElementProps) {
  const t = useTranslations('reconciliation');

  const entityTypeOptions = useMemo(() => getEntityTypeOptions(t), [t]);
  const discrepancyTypeOptions = useMemo(
    () => getDiscrepancyTypeOptions(t),
    [t]
  );
  const statusOptions = useMemo(() => getStatusOptions(t), [t]);

  // Inline view: horizontal layout without labels
  if (limitFilters) {
    return (
      <div className="flex items-center gap-3">
        <SelectDropdown
          name="entity_type"
          options={entityTypeOptions}
          value={filters.entity_type?.value || []}
          onChange={(value) => {
            updateFilter('entity_type', (value as string[]) || []);
          }}
          placeholder={t('filters.entity')}
          selectionMode="multiple"
          returnType="array"
          className="w-[200px]"
        />

        <SelectDropdown
          name="discrepancy_type"
          options={discrepancyTypeOptions}
          value={filters.discrepancy_type?.value || []}
          onChange={(value) => {
            updateFilter('discrepancy_type', (value as string[]) || []);
          }}
          placeholder={t('filters.type')}
          selectionMode="multiple"
          returnType="array"
          className="w-[300px]"
        />

        <SelectDropdown
          name="status"
          options={statusOptions}
          value={filters.status?.value || []}
          onChange={(value) => {
            updateFilter('status', (value as string[]) || []);
          }}
          placeholder={t('filters.status')}
          selectionMode="multiple"
          returnType="array"
          className="w-[250px]"
        />
      </div>
    );
  }

  // Drawer view: vertical layout with labels
  return (
    <div className="flex w-full flex-col gap-4">
      {/* Entity Type Filter */}
      <SelectDropdown
        name="entity_type"
        label={t('filters.entity')}
        labelPlacement="outside"
        options={entityTypeOptions}
        value={filters.entity_type?.value || []}
        onChange={(value) => {
          updateFilter('entity_type', (value as string[]) || []);
        }}
        placeholder={t('filters.entity')}
        selectionMode="multiple"
        returnType="array"
        className="w-full"
      />

      {/* Discrepancy Type Filter */}
      <SelectDropdown
        name="discrepancy_type"
        label={t('filters.type')}
        labelPlacement="outside"
        options={discrepancyTypeOptions}
        value={filters.discrepancy_type?.value || []}
        onChange={(value) => {
          updateFilter('discrepancy_type', (value as string[]) || []);
        }}
        placeholder={t('filters.type')}
        selectionMode="multiple"
        returnType="array"
        className="w-full"
      />

      {/* Status Filter */}
      <SelectDropdown
        name="status"
        label={t('filters.status')}
        labelPlacement="outside"
        options={statusOptions}
        value={filters.status?.value || []}
        onChange={(value) => {
          updateFilter('status', (value as string[]) || []);
        }}
        placeholder={t('filters.status')}
        selectionMode="multiple"
        returnType="array"
        className="w-full"
      />

      {/* Date Range Filter */}
      <div className="w-full">
        <label className="mb-1.5 block text-sm font-medium text-gray-900">
          {t('filters.dateRange')}
        </label>
        <DatePicker
          selected={filters.date_range?.value?.[0] || null}
          onChange={(dates: [Date | null, Date | null]) => {
            updateFilter('date_range', dates);
          }}
          startDate={filters.date_range?.value?.[0] || null}
          endDate={filters.date_range?.value?.[1] || null}
          selectsRange
          placeholderText={t('filters.dateRange')}
          dateFormat="dd.MM.yyyy"
          className="w-full"
          inputProps={{
            clearable: true,
            onClear: () => updateFilter('date_range', [null, null]),
          }}
        />
      </div>

      {/* Reset Button */}
      {isFiltered && (
        <Button
          variant="flat"
          size="sm"
          onClick={handleReset}
          className="mt-2 w-full gap-1.5 text-gray-600"
        >
          <PiTrashDuotone className="h-4 w-4" />
          {t('filters.reset')}
        </Button>
      )}
    </div>
  );
}
