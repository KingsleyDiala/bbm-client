'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { Badge, Text } from 'rizzui';
import Select from '@/components/ui/select-dropdown';
import { CustomerType } from '@/data/api/helper/standalone/customer-data';

type StatusOption = { value: string; name: string; label: React.ReactNode };

interface FilterElementProps {
  isFiltered: boolean;
  filters: {
    status: string[];
    customer_type: string[];
  };
  updateFilter: (key: 'status' | 'customer_type', value: string[]) => void;
  handleReset: () => void;
  limitFilters?: boolean;
}

export default function CustomerFilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  limitFilters = false,
}: FilterElementProps) {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');

  const statusOptions: StatusOption[] = useMemo(
    () => [
      {
        value: 'ACTIVE',
        name: t('customer.active'),
        label: (
          <div className="flex items-center">
            <Badge color="success" renderAsDot />
            <Text className="ms-2 font-medium text-green-dark">
              {t('customer.active')}
            </Text>
          </div>
        ),
      },
      {
        value: 'INACTIVE',
        name: t('customer.inactive'),
        label: (
          <div className="flex items-center">
            <Badge color="warning" renderAsDot />
            <Text className="ms-2 font-medium text-orange-dark">
              {t('customer.inactive')}
            </Text>
          </div>
        ),
      },
      {
        value: 'BLOCKED',
        name: t('customer.blocked'),
        label: (
          <div className="flex items-center">
            <Badge color="danger" renderAsDot />
            <Text className="ms-2 font-medium text-red-dark">
              {t('customer.blocked')}
            </Text>
          </div>
        ),
      },
    ],
    [t]
  );

  const typeOptions: StatusOption[] = useMemo(
    () => [
      {
        value: CustomerType.INDIVIDUAL,
        name: t('customer.types.INDIVIDUAL'),
        label: (
          <div className="flex items-center">
            <Badge color="secondary" renderAsDot />
            <Text className="ms-2 font-medium text-gray-700">
              {t('customer.types.INDIVIDUAL')}
            </Text>
          </div>
        ),
      },
      {
        value: CustomerType.COMPANY,
        name: t('customer.types.COMPANY'),
        label: (
          <div className="flex items-center">
            <Badge color="info" renderAsDot />
            <Text className="ms-2 font-medium text-blue-600">
              {t('customer.types.COMPANY')}
            </Text>
          </div>
        ),
      },
    ],
    [t]
  );

  // Handle onChange - ensure we always pass string[] to updateFilter
  const handleStatusChange = (
    value: string | string[] | number | number[] | null
  ) => {
    const arrayValue = Array.isArray(value)
      ? (value as string[])
      : value
        ? [String(value)]
        : [];
    updateFilter('status', arrayValue);
  };

  const handleTypeChange = (
    value: string | string[] | number | number[] | null
  ) => {
    const arrayValue = Array.isArray(value)
      ? (value as string[])
      : value
        ? [String(value)]
        : [];
    updateFilter('customer_type', arrayValue);
  };

  if (limitFilters) {
    // Limited inline filters for larger screens
    return (
      <>
        <Select
          withCheckBox
          withChips
          returnType="array"
          placeholder={t('status')}
          name="status-filter"
          options={statusOptions}
          value={filters.status}
          onChange={handleStatusChange}
          className="min-w-[180px]"
        />
        <Select
          withCheckBox
          withChips
          returnType="array"
          placeholder={t('customer.type')}
          name="type-filter"
          options={typeOptions}
          value={filters.customer_type}
          onChange={handleTypeChange}
          className="min-w-[180px]"
        />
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

  // Full filters for drawer view
  return (
    <>
      <Select
        withCheckBox
        withChips
        returnType="array"
        label={t('status')}
        placeholder={tCommon('forms.placeholders.selectStatus')}
        name="status-filter"
        options={statusOptions}
        value={filters.status}
        onChange={handleStatusChange}
        className="min-w-[200px]"
      />
      <Select
        withCheckBox
        withChips
        returnType="array"
        label={t('customer.type')}
        placeholder={tCommon('forms.placeholders.selectType')}
        name="type-filter"
        options={typeOptions}
        value={filters.customer_type}
        onChange={handleTypeChange}
        className="min-w-[200px]"
      />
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
