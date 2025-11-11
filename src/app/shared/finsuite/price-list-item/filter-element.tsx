'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import useClassStore from 'store/fs-manager/class-store';
import Select from '@/components/ui/select-dropdown';
import { SelectOption } from '@/components/ui/select';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | boolean | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const priceListStore = usePriceListStore();
  const classStore = useClassStore();

  // Price list filter options
  const priceListOptions: SelectOption[] = priceListStore.priceLists.map(
    (list) => ({
      name: list.name,
      value: list.id.toString(),
      label: list.name,
      disabled: !!list.archived_at,
    })
  );

  // ClassFilterOptions
  const classOptions: SelectOption[] = classStore.classes
    .filter((x) => x.is_active)
    .map((item) => ({
      name: item.name,
      value: item.id.toString(),
      label: item.name,
      category: item.category,
      disabled: !!item.archived_at,
    }));

  return (
    <>
      <Select
        name="price-list-filter"
        options={priceListOptions}
        value={filters['priceList']?.value}
        onChange={(value) => {
          updateFilter('priceList', value as string[], 'array');
        }}
        className="w-full min-w-[300px] !max-w-[400px]"
        {...(isMediumScreen && {
          label: 'Preisliste Filter',
          labelClassName: 'font-medium text-gray-700',
        })}
        withCheckBox
        placeholder="Preisliste auswählen"
        withChips
        selectionMode="multiple"
      />
      <Select
        options={classOptions}
        name="class-filter"
        value={filters['classes']?.value}
        selectionMode="multiple"
        className="w-full min-w-[300px] !max-w-[400px]"
        withCheckBox
        withChips
        withSection
        onChange={(value) => {
          updateFilter('classes', value as string[], 'array');
        }}
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Klasse auswählen"
      />
      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" /> Zurücksetzen
        </Button>
      ) : null}
    </>
  );
}
