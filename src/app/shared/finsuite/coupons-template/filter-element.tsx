'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import { Badge, Text } from 'rizzui';
import {
  DiscountType,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';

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
}: FilterElementProps) {
  const t = useTranslations('creditTransactions');
  const tCommon = useTranslations('common');

  // Status options
  const statusOptions: StatusOption[] = [
    {
      value: 'active',
      name: t('coupons.status.active'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-green-500" renderAsDot />
          <Text className="ms-2 font-medium text-green-700">
            {t('coupons.status.active')}
          </Text>
        </div>
      ),
    },
    {
      value: 'inactive',
      name: t('coupons.status.inactive'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('coupons.status.inactive')}
          </Text>
        </div>
      ),
    },
    {
      value: 'expired',
      name: t('coupons.status.expired'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-red-500" renderAsDot />
          <Text className="ms-2 font-medium text-red-700">
            {t('coupons.status.expired')}
          </Text>
        </div>
      ),
    },
    {
      value: 'exhausted',
      name: t('coupons.status.exhausted'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-orange-500" renderAsDot />
          <Text className="ms-2 font-medium text-orange-700">
            {t('coupons.status.exhausted')}
          </Text>
        </div>
      ),
    },
  ];

  // Discount type options
  const discountTypeOptions: StatusOption[] = [
    {
      value: DiscountType.PERCENTAGE,
      name: t('coupons.discountTypes.PERCENTAGE'),
      label: (
        <Badge className="bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          {t('coupons.discountTypes.PERCENTAGE')}
        </Badge>
      ),
    },
    {
      value: DiscountType.FIXED_AMOUNT,
      name: t('coupons.discountTypes.FIXED_AMOUNT'),
      label: (
        <Badge className="bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
          {t('coupons.discountTypes.FIXED_AMOUNT')}
        </Badge>
      ),
    },
  ];

  // Category options (exclude ALL since it's a meta-value)
  const categoryOptions: StatusOption[] = Object.values(CoverageCategory)
    .filter((cat) => cat !== CoverageCategory.ALL)
    .map((cat) => ({
      value: cat,
      name: t(`coupons.categories.${cat}`),
      label: (
        <Text className="font-medium text-gray-700">
          {t(`coupons.categories.${cat}`)}
        </Text>
      ),
    }));

  const selectProps = {
    withCheckBox: true,
    withChips: true,
    selectionMode: 'multiple' as const,
    className: 'min-w-[200px]',
  };

  return (
    <>
      {/* Status Filter */}
      <Select
        {...selectProps}
        label={t('coupons.filters.status')}
        placeholder={t('coupons.filters.selectStatus')}
        aria-label="status-filter"
        name="status-filter"
        options={statusOptions}
        value={filters['status']?.value ?? []}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
      />

      {/* Discount Type Filter */}
      <Select
        {...selectProps}
        label={t('coupons.filters.discountType')}
        placeholder={t('coupons.filters.selectDiscountType')}
        aria-label="discount-type-filter"
        name="discount-type-filter"
        options={discountTypeOptions}
        value={filters['discount_type']?.value ?? []}
        onChange={(e) => updateFilter('discount_type', e as any[], 'array')}
      />

      {/* Category Filter */}
      <Select
        {...selectProps}
        label={t('coupons.filters.category')}
        placeholder={t('coupons.filters.selectCategory')}
        aria-label="category-filter"
        name="category-filter"
        options={categoryOptions}
        value={filters['category']?.value ?? []}
        onChange={(e) => updateFilter('category', e as any[], 'array')}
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
