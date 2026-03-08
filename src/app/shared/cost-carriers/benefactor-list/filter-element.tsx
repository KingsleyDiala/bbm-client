'use client';

import React, { useEffect } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import { AxiosResponse } from 'axios';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import { useQuery } from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import PriceField from '@/components/controlled-table/price-field';
import { Badge, Text } from 'rizzui';
import { QUERY_KEYS } from '@/config/query-config';

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[] | boolean,
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean;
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
  ...props
}: FilterElementProps) {
  const branchStore = useBranchStore();
  const { showError } = useFeedbackModal();
  const { t } = useCommonTranslation();

  // Status options with localized display names
  // Note: values must match DB-stored strings (German)
  const statusOptions = [
    {
      value: 'Aktiv',
      name: t('benefactorTable.status.active'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('benefactorTable.status.active')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Entwurf',
      name: t('benefactorTable.status.draft'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('benefactorTable.status.draft')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Inaktiv',
      name: t('benefactorTable.status.inactive'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('benefactorTable.status.inactive')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Archiviert',
      name: t('benefactorTable.status.archived'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('benefactorTable.status.archived')}
          </Text>
        </div>
      ),
    },
  ];

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    // Handle both AxiosResponse wrapped data and direct array response
    const branchesData = data?.branches?.data ?? data?.branches ?? [];
    branchStore.setBranches(Array.isArray(branchesData) ? branchesData : []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    showError(t('toast.errors.loadError'), { title: t('error') });
  };

  // Use Query to await al api branches and classes
  const filterDataQuery = useQuery({
    queryKey: [QUERY_KEYS.FILTER_DATA],
    queryFn: async () => {
      const branches = await branchApi.getAll();
      return {
        branches,
      };
    },
    enabled: false,
  });

  // Handle success effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.data) {
      onSuccessfulApiCall(filterDataQuery.data);
    }
  }, [filterDataQuery.data]);

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDataQuery.error) {
      onErrorApiCall();
    }
  }, [filterDataQuery.error]);

  const { refetch } = filterDataQuery;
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

  const renderFilters = () => {
    if (props.limitFilters) {
      return (
        <>
          {/* PRICE BALANCE  */}
          <PriceField
            label={t('benefactorTable.columns.balance')}
            value={filters['balance']}
            onChange={(data) => updateFilter('balance', data, 'range')}
          />

          {/* PRICE TO PAY  */}
          <PriceField
            label={t('benefactorTable.columns.toPay')}
            value={filters['to_pay']}
            onChange={(data) => updateFilter('to_pay', data, 'range')}
          />

          {/* PRICE PAID  */}
          <PriceField
            label={t('benefactorTable.columns.paid')}
            value={filters['paid']}
            onChange={(data) => updateFilter('paid', data, 'range')}
          />
          {/* FILTER DATA BY BRANCH */}

          {isFiltered ? (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
              {t('button.reset')}
            </Button>
          ) : null}
        </>
      );
    }
    return (
      <>
        {/* PRICE BALANCE  */}
        <PriceField
          label={t('benefactorTable.columns.balance')}
          value={filters['balance']}
          onChange={(data) => updateFilter('balance', data, 'range')}
        />

        {/* PRICE TO PAY  */}
        <PriceField
          label={t('benefactorTable.columns.toPay')}
          value={filters['to_pay']}
          onChange={(data) => updateFilter('to_pay', data, 'range')}
        />

        {/* PRICE PAID  */}
        <PriceField
          label={t('benefactorTable.columns.paid')}
          value={filters['paid']}
          onChange={(data) => updateFilter('paid', data, 'range')}
        />
        {/* FILTER DATA BY BRANCH */}
        <Select
          withCheckBox
          withChips
          name="branch"
          placeholder={t('forms.placeholders.selectBranch')}
          aria-label="branch-select-filter"
          options={branchOptions}
          selectionMode="multiple"
          value={filters['branch']?.value}
          selectedKeys={filters['branch']?.value}
          onChange={(e) => updateFilter('branch', e as any[], 'array')}
          className="w-full min-w-[300px] max-w-[400px]"
          label={t('forms.labels.branch')}
        />

        {/* FILTER DATA BY STATUS */}
        <Select
          withCheckBox
          withChips
          name="status"
          placeholder={t('forms.placeholders.selectStatus')}
          aria-label="status-select-filter"
          options={statusOptions}
          selectionMode="multiple"
          value={filters['status']?.value}
          selectedKeys={filters['status']?.value}
          onChange={(e) => updateFilter('status', e as any[], 'array')}
          className="w-full min-w-[300px] max-w-[400px]"
          label={t('benefactorTable.columns.status')}
        />
        {isFiltered ? (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
            {t('button.reset')}
          </Button>
        ) : null}
      </>
    );
  };
  return <>{renderFilters()}</>;
}
