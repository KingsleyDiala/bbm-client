'use client';

import React, { useEffect } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { Switch } from '@/components/ui/switch';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import toast from 'react-hot-toast';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { AxiosResponse } from 'axios';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useQuery } from 'react-query';
import PriceField from '@/components/controlled-table/price-field';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
};

// FilterElement utility data types
type TData = {
  branches: AxiosResponse<TBranch[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const branchStore = useBranchStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    branchStore.setBranches(data.branches.data ?? []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    toast.error('Fehler beim Laden der Daten');
  };

  // Use Query to await al api branches and classes
  const { refetch } = useQuery(
    'filter-data',
    async () => {
      const branches = await branchApi.getAll();
      return {
        branches,
      };
    },
    {
      refetchOnWindowFocus: true,
      onError: onErrorApiCall,
      onSuccess: onSuccessfulApiCall,
      retry: 2,
      enabled: false,
    }
  );
  // Get the branches from the branch store and map them to the branch options
  const branchOptions = branchStore.branches.map((branch) => ({
    value: branch.id,
    name: branch.name,
    label: branch.name,
  }));

  useEffect(() => {
    if (!branchStore.branches.length) {
      refetch();
    }
  }, []);

  return (
    <>
      {/* PRICE  */}
      <PriceField
        value={filters['balance']}
        onChange={(data) => updateFilter('balance', data, 'range')}
      />
      {/* FILTER DATA BY BRANCH */}
      <Select
        withCheckBox
        withChips
        name="branch"
        placeholder="Filiale auswählen"
        aria-label="status-select-filter"
        options={branchOptions}
        selectionMode="multiple"
        value={filters['branch']?.value}
        selectedKeys={filters['branch']?.value}
        onChange={(e) => updateFilter('branch', e as any[], 'array')}
        className="w-fit min-w-[300px]"
        {...(isMediumScreen && {
          label: 'Filiale',
          labelClassName: 'font-medium text-gray-700',
          className: 'w-full',
        })}
      />
      <Switch
        label="Archiviert anzeigen"
        className="col-span-full"
        checked={filters['showArchived'].value}
        onChange={(value) =>
          updateFilter('showArchived', value.target.checked, 'boolean')
        }
        switchClassName="dark:border-gray-400 "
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
