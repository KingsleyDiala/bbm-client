'use client';

import React, { useEffect } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import DateFiled from '@/components/controlled-table/date-field';
import PriceField from '@/components/controlled-table/price-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import { useMedia } from '@/hooks/use-media';
import BranchField from '@/components/controlled-table/branch-field';
import useBranchStore from 'store/fs-manager/branch-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { AxiosResponse } from 'axios';
import useClassStore from 'store/fs-manager/class-store';
import { IFilterCriteria } from '@/hooks/use-table';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import BenefactorField from '@/components/controlled-table/benefactor-field';
import { SelectOption } from '@/components/ui/select';
import Select from '@/components/ui/select-dropdown';

const statusOptions = [
  {
    value: 'Aktiv',
    name: 'Aktiv',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Aktiv</Text>
      </div>
    ),
  },
  {
    value: 'Entwurf',
    name: 'Entwurf',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Entwurf</Text>
      </div>
    ),
  },
  {
    value: 'Inaktiv',
    name: 'Inaktiv',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Inaktiv</Text>
      </div>
    ),
  },
  {
    value: 'Archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  showArchive?: boolean;
  onShowArchive?: () => void;
  onHideArchive?: () => void;
  onBlendInArchive?: () => void;
  onBlendOutArchive?: () => void;
  isArchived?: string;
}

// FilterElement utility data types
type TData = {
  branches: AxiosResponse<TBranch[], any>;
  classes: AxiosResponse<TClass[], any>;
  benefactors: AxiosResponse<TBenefactor[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const isSmallScreen = useMedia('max-width: 1440px', false);
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const benefactorStore = useBenefactorStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    branchStore.setBranches(data.branches.data ?? []);
    classStore.setClasses(data.classes.data ?? []);
    benefactorStore.setBenefactors(data.benefactors.data ?? []);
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
      const classes = await classApi.getAll();
      const benefactors = await benefactorApi.getAll();
      return { branches, classes, benefactors };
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

  // Get the classes from the class store and map them to the class options
  const classOptions: SelectOption[] = classStore.classes.map((item) => ({
    value: item.id,
    name: item.name,
    label: item.name,
  }));

  // Get the benefactors from the store and map to benefactor options
  const benefactorOptions = benefactorStore.benefactors.map((benefactor) => ({
    value: benefactor.id,
    name: benefactor.name,
    label: benefactor.name,
  }));

  useEffect(() => {
    if (branchStore.branches.length === 0 || classStore.classes.length === 0) {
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
      {/* REGISTRATION DATE */}
      <DateFiled
        selected={getDateRangeStateValues(
          filters['registration_date']?.value[0]
        )}
        startDate={getDateRangeStateValues(
          filters['registration_date']?.value[0]
        )}
        endDate={getDateRangeStateValues(
          filters['registration_date']?.value[1]
        )}
        onChange={(date: any) =>
          updateFilter('registration_date', date, 'date')
        }
        placeholderText="Zeitraum auswählen"
        {...(isSmallScreen && {
          inputProps: {
            label: 'Anmeldedatum von bis',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      {/* BRANCH */}
      <BranchField
        aria-label="Filiale"
        name="branch-filter"
        value={filters['branch']?.value}
        disabled={branchStore.branches.length === 0}
        options={branchOptions}
        onChange={(e) => updateFilter('branch', e, 'array')}
        className={' w-64'}
        {...(isSmallScreen && {
          label: 'Filiale',
          labelClassName: 'font-medium text-gray-700',
        })}
      />
      {/* FILTER DATA BY STATUS */}
      <Select
        name="status"
        aria-label={'Status'}
        options={statusOptions}
        value={filters['status']?.value}
        onChange={(e: string[]) => updateFilter('status', e, 'array')}
        {...(isMediumScreen && {
          label: 'Status',
          labelClassName: 'font-medium text-gray-700',
        })}
        placeholder="Status auswählen"
      />

      {/* CLASS FILTER */}
      <Select
        name="class"
        placeholder="Klasse auswählen"
        aria-label="class-select-filter"
        options={classOptions}
        value={filters['classes']?.value}
        onChange={(e) => updateFilter('classes', e, 'array')}
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
      />

      {/* BENEFACTOR FILTER */}
      <BenefactorField
        aria-label="Benefactor-filter"
        name="benefactor-filter"
        value={filters['benefactors']?.value}
        disabled={benefactorStore.benefactors.length === 0}
        options={benefactorOptions}
        onChange={(e) => updateFilter('benefactor', e, 'array')}
        {...(isMediumScreen && {
          label: 'Kostenträger',
          labelClassName: 'font-medium text-gray-700',
        })}
      />

      {/* RESET BUTTON */}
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
