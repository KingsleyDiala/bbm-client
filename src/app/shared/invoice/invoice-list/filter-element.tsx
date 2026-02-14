'use client';

import React from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import DateFiled from '@/components/controlled-table/date-field';
import PriceField from '@/components/controlled-table/price-field';
import StatusField from '@/components/controlled-table/status-field';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDateRangeStateValues } from '@/utils/get-formatted-date';
import { useMedia } from '@/hooks/use-media';
import { IFilterCriteria } from '@/hooks/use-table';

const getStatusOptions = (t: (key: string) => string) => [
  {
    value: 'DRAFT',
    name: t('statuses.DRAFT'),
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">
          {t('statuses.DRAFT')}
        </Text>
      </div>
    ),
  },
  {
    value: 'SENT',
    name: t('statuses.SENT'),
    label: (
      <div className="flex items-center">
        <Badge color="info" renderAsDot />
        <Text className="ms-2 font-medium text-blue-dark">
          {t('statuses.SENT')}
        </Text>
      </div>
    ),
  },
  {
    value: 'VIEWED',
    name: t('statuses.VIEWED'),
    label: (
      <div className="flex items-center">
        <Badge color="info" renderAsDot />
        <Text className="ms-2 font-medium text-blue-dark">
          {t('statuses.VIEWED')}
        </Text>
      </div>
    ),
  },
  {
    value: 'PARTIAL',
    name: t('statuses.PARTIAL'),
    label: (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">
          {t('statuses.PARTIAL')}
        </Text>
      </div>
    ),
  },
  {
    value: 'PAID',
    name: t('statuses.PAID'),
    label: (
      <div className="flex items-center">
        <Badge color="success" renderAsDot />
        <Text className="ms-2 font-medium text-green-dark">
          {t('statuses.PAID')}
        </Text>
      </div>
    ),
  },
  {
    value: 'OVERDUE',
    name: t('statuses.OVERDUE'),
    label: (
      <div className="flex items-center">
        <Badge color="danger" renderAsDot />
        <Text className="ms-2 font-medium text-red-dark">
          {t('statuses.OVERDUE')}
        </Text>
      </div>
    ),
  },
  {
    value: 'VOID',
    name: t('statuses.VOID'),
    label: (
      <div className="flex items-center">
        <Badge className="bg-gray-400" renderAsDot />
        <Text className="ms-2 font-medium text-gray-600">
          {t('statuses.VOID')}
        </Text>
      </div>
    ),
  },
];

type FilterElementProps = {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    filterType: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  t: (key: string) => string;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  t,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const statusOptions = getStatusOptions(t);

  // Access the .value property from the filter state for components that expect raw values
  const createdAtValue = filters['created_at']?.value ?? [null, null];
  const dueDateValue = filters['due_date']?.value ?? [null, null];
  const statusValue = filters['status']?.value ?? '';

  // PriceField expects the full filter object {type, value}
  const amountFilter = filters['total_amount'] ?? {
    type: 'range',
    value: ['', ''],
  };

  return (
    <>
      <PriceField
        value={amountFilter}
        onChange={(data) => updateFilter('total_amount', data, 'range')}
      />
      <DateFiled
        selected={getDateRangeStateValues(createdAtValue[0])}
        startDate={getDateRangeStateValues(createdAtValue[0])}
        endDate={getDateRangeStateValues(createdAtValue[1])}
        onChange={(date: any) => {
          updateFilter('created_at', date, 'date');
        }}
        placeholderText={t('filter.selectCreatedDate')}
        {...(isMediumScreen && {
          inputProps: {
            label: t('filter.createdDate'),
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      <DateFiled
        selected={getDateRangeStateValues(dueDateValue[0])}
        startDate={getDateRangeStateValues(dueDateValue[0])}
        endDate={getDateRangeStateValues(dueDateValue[1])}
        onChange={(date: any) => {
          updateFilter('due_date', date, 'date');
        }}
        placeholderText={t('filter.selectDueDate')}
        {...(isMediumScreen && {
          inputProps: {
            label: t('dueDate'),
            labelClassName: 'font-medium text-gray-700',
          },
        })}
      />
      <StatusField
        options={statusOptions}
        value={statusValue}
        onChange={(value: string) => {
          updateFilter('status', value, 'string');
        }}
        getOptionValue={(option) => option.value}
        displayValue={(selected: string) =>
          statusOptions.find((option) => option.value === selected)?.label ??
          selected
        }
        {...(isMediumScreen && {
          label: t('status'),
          labelClassName: 'font-medium text-gray-700',
        })}
      />
      {isFiltered ? (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />{' '}
          {t('filter.clear')}
        </Button>
      ) : null}
    </>
  );
}
