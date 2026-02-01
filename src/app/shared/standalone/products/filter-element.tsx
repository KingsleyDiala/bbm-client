'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { Badge, Text } from 'rizzui';
import Select from '@/components/ui/select-dropdown';
import {
  ProductType,
  ProductStatus,
  ProductCategory,
} from '@/data/api/helper/standalone/product-data';

type FilterOption = { value: string; name: string; label: React.ReactNode };

interface ProductFilters {
  status: string[];
  product_type: string[];
  category_id: string[];
}

interface FilterElementProps {
  isFiltered: boolean;
  filters: ProductFilters;
  updateFilter: (key: keyof ProductFilters, value: string[]) => void;
  handleReset: () => void;
  limitFilters?: boolean;
  categories?: ProductCategory[];
}

// Status badge colors
const getStatusBadgeColor = (status: ProductStatus) => {
  switch (status) {
    case ProductStatus.ACTIVE:
      return 'success';
    case ProductStatus.INACTIVE:
      return 'warning';
    case ProductStatus.ARCHIVED:
      return 'secondary';
    default:
      return 'secondary';
  }
};

const getStatusTextColor = (status: ProductStatus) => {
  switch (status) {
    case ProductStatus.ACTIVE:
      return 'text-green-dark';
    case ProductStatus.INACTIVE:
      return 'text-orange-dark';
    case ProductStatus.ARCHIVED:
      return 'text-gray-600';
    default:
      return 'text-gray-600';
  }
};

export default function ProductFilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  limitFilters = false,
  categories = [],
}: FilterElementProps) {
  const t = useTranslations('standalone-invoice');
  const tCommon = useTranslations('common');

  const statusOptions: FilterOption[] = useMemo(
    () => [
      {
        value: ProductStatus.ACTIVE,
        name: t('product.status.ACTIVE'),
        label: (
          <div className="flex items-center">
            <Badge
              color={getStatusBadgeColor(ProductStatus.ACTIVE)}
              renderAsDot
            />
            <Text
              className={`ms-2 font-medium ${getStatusTextColor(
                ProductStatus.ACTIVE
              )}`}
            >
              {t('product.status.ACTIVE')}
            </Text>
          </div>
        ),
      },
      {
        value: ProductStatus.INACTIVE,
        name: t('product.status.INACTIVE'),
        label: (
          <div className="flex items-center">
            <Badge
              color={getStatusBadgeColor(ProductStatus.INACTIVE)}
              renderAsDot
            />
            <Text
              className={`ms-2 font-medium ${getStatusTextColor(
                ProductStatus.INACTIVE
              )}`}
            >
              {t('product.status.INACTIVE')}
            </Text>
          </div>
        ),
      },
      {
        value: ProductStatus.ARCHIVED,
        name: t('product.status.ARCHIVED'),
        label: (
          <div className="flex items-center">
            <Badge
              color={getStatusBadgeColor(ProductStatus.ARCHIVED)}
              renderAsDot
            />
            <Text
              className={`ms-2 font-medium ${getStatusTextColor(
                ProductStatus.ARCHIVED
              )}`}
            >
              {t('product.status.ARCHIVED')}
            </Text>
          </div>
        ),
      },
    ],
    [t]
  );

  const typeOptions: FilterOption[] = useMemo(
    () => [
      {
        value: ProductType.SERVICE,
        name: t('product.types.SERVICE'),
        label: (
          <div className="flex items-center">
            <Badge color="info" renderAsDot />
            <Text className="ms-2 font-medium text-blue-600">
              {t('product.types.SERVICE')}
            </Text>
          </div>
        ),
      },
      {
        value: ProductType.PRODUCT,
        name: t('product.types.PRODUCT'),
        label: (
          <div className="flex items-center">
            <Badge color="secondary" renderAsDot />
            <Text className="ms-2 font-medium text-gray-700">
              {t('product.types.PRODUCT')}
            </Text>
          </div>
        ),
      },
    ],
    [t]
  );

  const categoryOptions: FilterOption[] = useMemo(
    () =>
      categories.map((cat) => ({
        value: cat.id,
        name: cat.name,
        label: (
          <div className="flex items-center">
            <Text className="font-medium text-gray-700">{cat.name}</Text>
          </div>
        ),
      })),
    [categories]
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
    updateFilter('product_type', arrayValue);
  };

  const handleCategoryChange = (
    value: string | string[] | number | number[] | null
  ) => {
    const arrayValue = Array.isArray(value)
      ? (value as string[])
      : value
      ? [String(value)]
      : [];
    updateFilter('category_id', arrayValue);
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
          placeholder={t('product.type')}
          name="type-filter"
          options={typeOptions}
          value={filters.product_type}
          onChange={handleTypeChange}
          className="min-w-[180px]"
        />
        {categoryOptions.length > 0 && (
          <Select
            withCheckBox
            withChips
            returnType="array"
            placeholder={t('product.category')}
            name="category-filter"
            options={categoryOptions}
            value={filters.category_id}
            onChange={handleCategoryChange}
            className="min-w-[180px]"
          />
        )}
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
        label={t('product.type')}
        placeholder={tCommon('forms.placeholders.selectType')}
        name="type-filter"
        options={typeOptions}
        value={filters.product_type}
        onChange={handleTypeChange}
        className="min-w-[200px]"
      />
      {categoryOptions.length > 0 && (
        <Select
          withCheckBox
          withChips
          returnType="array"
          label={t('product.category')}
          placeholder={tCommon('forms.placeholders.selectCategory')}
          name="category-filter"
          options={categoryOptions}
          value={filters.category_id}
          onChange={handleCategoryChange}
          className="min-w-[200px]"
        />
      )}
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
