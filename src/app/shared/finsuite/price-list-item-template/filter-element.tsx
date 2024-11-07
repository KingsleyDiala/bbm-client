'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import SelectComponent from '@/components/controlled-table/status-field';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';
import Select, { SelectOption } from '@/components/ui/select';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import useClassStore from 'store/fs-manager/class-store';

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
  const classOptions: SelectOption[] = classStore.classes.map((item) => ({
    name: item.name,
    value: item.id.toString(),
    label: item.name,
    disabled: !!item.archived_at,
  }));

  return (
    <>
      <Select
        selectClassName="h-10 min-w-[150px]"
        dropdownClassName="p-1.5"
        optionClassName="h-9"
        options={priceListOptions}
        value={filters['priceList']?.value}
        onChange={(value: string) => {
          updateFilter('priceList', value, 'string');
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) =>
          priceListOptions.filter((x) => x.value === selected)[0].name
        }
        {...(isMediumScreen && {
          label: 'Preisliste Filter',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Preisliste auswählen"
        clearable
        onClear={() => updateFilter('priceList', '', 'string')}
      />
      <SelectComponent
        options={classOptions}
        value={filters['classes']?.value}
        onChange={(value: string) => {
          updateFilter('classes', value, 'string');
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) =>
          classOptions.filter((x) => x.value === selected)[0]?.label
        }
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Klasse auswählen"
        clearable
        onClear={() => updateFilter('classes', '', 'string')}
      />
      <Switch
        label="Archiviert anzeigen"
        className="col-span-full"
        checked={filters['showArchived']?.value}
        onChange={(value) => {
          updateFilter('showArchived', value.target.checked, 'boolean');
        }}
        switchClassName="dark:border-gray-400"
        handlerClassName="dark:bg-gray-400"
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
