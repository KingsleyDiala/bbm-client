'use client';

import React, { useEffect } from 'react';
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
import SelectLoader from '@/components/loader/select-loader';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-data';
import toast from 'react-hot-toast';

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

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (columnId: string, filterValue: string | any[]) => void;
  handleReset: () => void;
  showArchive?: boolean;
  onShowArchive?: () => void;
  onHideArchive?: () => void;
  onBlendInArchive?: () => void;
  onBlendOutArchive?: () => void;
  archiveStatus?: string;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  onHideArchive,
  onShowArchive,
  onBlendInArchive,
  onBlendOutArchive,
  showArchive = false,
  archiveStatus,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const options = showArchive
    ? statusOptions
    : statusOptions.filter((option) => option.value !== 'archiviert');

  const branches = useBranchStore((state) => state.branches);
  const branchOptions = branches.map((branch) => ({
    value: branch.id,
    name: branch.name,
    label: branch.name,
  }));

  async function fetchBranchesData() {
    const response = await branchApi.getAll();
    if (response) {
      useBranchStore.setState({ branches: response.data });
    } else {
      toast.error('Fehler beim Laden der Filialen');
      useBranchStore.setState({ branches: [] });
    }
  }

  // Get branch key from the branch name
  function getBranchKey(name: string): string[] {
    return branchOptions
      .filter((branch) => branch.name === name)
      .map((branch) => branch.value);
  }

  // Get branch name from the branch key
  function getBranchName(key: string): string {
    return branchOptions
      .filter((branch) => branch.value === key)
      .map((branch) => branch.name)[0];
  }

  useEffect(() => {
    if (branches.length === 0) {
      fetchBranchesData();
    }
  }, []);

  return (
    <>
      {/* PRICE  */}
      <PriceField
        value={filters['balance']}
        onChange={(data) => updateFilter('balance', data)}
      />
      {/* REGISTRATION DATE */}
      <DateFiled
        selected={getDateRangeStateValues(filters['registration_date'][0])}
        startDate={getDateRangeStateValues(filters['registration_date'][0])}
        endDate={getDateRangeStateValues(filters['registration_date'][1])}
        onChange={(date: any) => updateFilter('registration_date', date)}
        placeholderText="Zeitraum auswählen"
        {...(isMediumScreen && {
          inputProps: {
            label: 'Anmeldedatum von bis',
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      {/* BRANCH */}
      {branches ? (
        <BranchField
          name="branch-filter"
          value={filters['branch']}
          selectedKeys={
            filters['branch'] ? getBranchKey(filters['branch']) : []
          }
          disabled={branches.length === 0}
          options={branchOptions}
          onChange={(value: string[]) => {
            updateFilter('branch', getBranchName(value[0]) ?? '');
          }}
          {...(isMediumScreen && {
            label: 'Filiale',
            labelClassName: 'font-medium text-gray-700',
          })}
        />
      ) : (
        <SelectLoader />
      )}
      {/* SHOW OR HIDE ARCHIVED DATA */}
      <StatusField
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
      <StatusField
        options={options}
        value={filters['status']}
        onChange={(value: string) => {
          updateFilter('status', value);
          value.toLocaleLowerCase() === 'archiviert'
            ? onShowArchive?.()
            : onHideArchive?.();
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string | []) =>
          statusOptions.find(
            (option) => option.value.toLocaleLowerCase() === selected
          )?.label ?? typeof selected === 'string'
            ? selected
            : selected.join(' - ')
        }
        {...(isMediumScreen && {
          label: 'Status',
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
