'use client';

import React, { useEffect, useState } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import DateFiled from '@/components/controlled-table/date-field';
import PriceField from '@/components/controlled-table/price-field';
import StatusField from '@/components/controlled-table/status-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import { useMedia } from '@/hooks/use-media';
import BranchField from '@/components/controlled-table/branch-field';
import useBranchStore from 'store/fs-manager/branch-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-data';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-data';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { AxiosResponse } from 'axios';
import useClassStore from 'store/fs-manager/class-store';
import Select from '@/components/ui/select-dropdown';
import { IFilterCriteria } from '@/hooks/use-table';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import BenefactorField from '@/components/controlled-table/benefactor-field';

const statusOptions = [
  {
    value: 'aktiv',
    name: 'Aktiv',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Aktiv</Text>
      </div>
    ),
  },
  {
    value: 'entwurf',
    name: 'Entwurf',
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">Entwurf</Text>
      </div>
    ),
  },
  {
    value: 'inaktiv',
    name: 'Inaktiv',
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">Inaktiv</Text>
      </div>
    ),
  },
  {
    value: 'archiviert',
    name: 'Archiviert',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Archiviert</Text>
      </div>
    ),
  },
];

const archiveOptions = [
  {
    value: 'einblenden',
    name: 'einblenden',
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">Einblenden</Text>
      </div>
    ),
  },
  {
    value: 'ausblenden',
    name: 'ausblenden',
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">Ausblenden</Text>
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
  archiveStatus?: string;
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
  onBlendInArchive,
  onBlendOutArchive,
  archiveStatus,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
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
  const classOptions = classStore.classes.map((item) => ({
    value: item.id,
    name: item.name,
    label: item.name,
    category: item.category,
  }));

  // Get the benefactors from the store and map to benefactor options
  const benefactorOptions = benefactorStore.benefactors.map((benefactor) => ({
    value: benefactor.id,
    name: benefactor.name,
    label: benefactor.name,
  }));

  // Selected classes
  const [selectedClass, setSelectedClass] = useState(
    classOptions?.filter((item) => filters['class']?.value?.includes(item.name))
  );
  // Selected branches
  const [selectedBranch, setSelectedBranch] = useState(
    branchOptions?.filter(
      (item) => filters['branch']?.value?.includes(item.name)
    )
  );
  // Selected Benefactors
  const [selectedBenefactors, setSelectedBenefactors] = useState(
    benefactorOptions?.filter(
      (item) => filters['benefactors']?.value?.includes(item.name)
    )
  );

  const onSelectBranch = (value: string[]) => {
    const options = branchOptions.filter((option) =>
      value.includes(option.value)
    );
    setSelectedBranch(options);
    const branches = options.map((options) => options.name);
    updateFilter('branch', branches, 'array');
  };

  const onSelectBenefactor = (value: string[]) => {
    const options = benefactorOptions.filter((option) =>
      value.includes(option.value)
    );
    setSelectedBenefactors(options);
    const benefactors = options.map((options) => options.name);
    updateFilter('benefactors', benefactors, 'benefactors');
  };

  useEffect(() => {
    if (branchStore.branches.length === 0 || classStore.classes.length === 0) {
      refetch();
    }
  }, []);

  useEffect(() => {
    if (!filters['class']?.value?.length) setSelectedClass([]);
    if (!filters['branch']?.value?.length) setSelectedBranch([]);
    if (!filters['benefactors']?.value?.length) setSelectedBenefactors([]);
  }, [filters]);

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
        {...(isMediumScreen && {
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
        selectedKeys={selectedBranch.map((branch) => branch.value)}
        disabled={branchStore.branches.length === 0}
        options={branchOptions}
        onChange={onSelectBranch}
        {...(isMediumScreen && {
          label: 'Filiale',
          labelClassName: 'font-medium text-gray-700',
        })}
      />
      {/* SHOW OR HIDE ARCHIVED DATA */}
      <StatusField
        aria-label={'Archiv'}
        options={archiveOptions}
        value={archiveStatus}
        onChange={(value: string) => {
          value.toLocaleLowerCase() === 'einblenden'
            ? onBlendInArchive?.()
            : onBlendOutArchive?.();
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string | []) =>
          statusOptions.find((option) => option.value === selected)?.label ??
          typeof selected === 'string'
            ? selected
            : selected.join(' - ')
        }
        {...(isMediumScreen && {
          label: 'Archiv',
          labelClassName: 'font-medium text-gray-700',
        })}
      />
      {/* STATUS */}

      {/* CLASS FILTER */}
      <Select
        aria-label="class-select-filter"
        options={classOptions}
        value={filters['class']?.value}
        withSection
        withChips
        selectionMode="multiple"
        selectedKeys={selectedClass.map((x) => x.value)}
        onChange={(value) => {
          const selectedClasses = (value as string[]).map(
            (id) => classStore?.classes?.find((item) => item.id === id)
          );
          const query = selectedClasses.map((item) => item?.name);
          setSelectedClass(
            classOptions.filter((item) => value.includes(item.value))
          );
          updateFilter('class', query, 'array');
        }}
        {...(isMediumScreen && {
          label: 'Klasse',
          labelClassName: 'font-medium text-gray-700',
        })}
        name="student-filter-class"
      />

      {/* BENEFACTOR FILTER */}
      <BenefactorField
        aria-label="Benefactor-filter"
        name="benefactor-filter"
        value={filters['benefactors']?.value}
        selectedKeys={selectedBenefactors.map((benefactor) => benefactor.value)}
        disabled={benefactorStore.benefactors.length === 0}
        options={benefactorOptions}
        onChange={onSelectBenefactor}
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
