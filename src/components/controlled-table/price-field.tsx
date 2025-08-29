'use client';

import { useEffect, useState } from 'react';
import { Text } from '@/components/ui/text';
import { Input } from '@/components/ui/input';
import { IFilterCriteria } from '@/hooks/use-table';
import { useTranslations } from 'next-intl';

type PriceFieldTypes = {
  label?: string;
  value: IFilterCriteria;
  onChange: ([]: string[]) => void;
};

export default function PriceField({
  label,
  value,
  onChange,
}: PriceFieldTypes) {
  const t = useTranslations('common');
  const defaultLabel = label || t('forms.labels.balance');

  const [minPrice, setMinPrice] = useState(value.value[0] ?? '');
  const [maxPrice, setMaxPrice] = useState(value.value[1] ?? '');

  function handleMinPrice(value: string) {
    setMinPrice(() => value);
    onChange([value, maxPrice]);
  }

  function handleMaxPrice(value: string) {
    setMaxPrice(() => value);
    onChange([minPrice, value]);
  }

  useEffect(() => {
    setMinPrice(value.value[0]);
    setMaxPrice(value.value[1]);
  }, [value]);

  return (
    <div className="price-field flex items-center">
      <Text
        as="span"
        className="mr-2 whitespace-nowrap font-medium text-gray-500"
      >
        {defaultLabel}
      </Text>
      <div className="flex items-center">
        <Input
          aria-label="price-min"
          prefix={'€'}
          inputClassName="w-24 h-9"
          type="number"
          placeholder="0.00"
          min={0}
          value={minPrice}
          onChange={(event) => handleMinPrice(event.target.value)}
        />
        <Text as="span" className="mx-1.5 h-0.5 w-3 bg-gray-200" />
        <Input
          aria-label="price-max"
          prefix={'€'}
          min={Number(minPrice)}
          inputClassName="w-24 h-9"
          type="number"
          placeholder="100.00"
          value={maxPrice}
          onChange={(event) => handleMaxPrice(event.target.value)}
          disabled={minPrice?.length > 0 ? false : true}
        />
      </div>
    </div>
  );
}
