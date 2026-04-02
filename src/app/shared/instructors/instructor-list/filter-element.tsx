'use client';

import { useEffect, useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

import { IFilterCriteria } from '@/hooks/use-table';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import Select from '@/components/ui/select-dropdown';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import { useQuery } from '@tanstack/react-query';
import { AxiosResponse } from 'axios';
import { TClass } from '@/data/api/helper/fahrschule/class';
import useClassStore from 'store/fs-manager/master-data/class-store';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
}

// FilterElement utility data types
type TData = {
  classes: AxiosResponse<TClass[], any>;
};

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
}: FilterElementProps) {
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();

  const statusOptions = [
    {
      value: 'ACTIVE',
      name: t('instructorStatus.active'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('instructorStatus.active')}
          </Text>
        </div>
      ),
    },
    {
      value: 'DRAFT',
      name: t('instructorStatus.draft'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('instructorStatus.draft')}
          </Text>
        </div>
      ),
    },
    {
      value: 'INACTIVE',
      name: t('instructorStatus.inactive'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('instructorStatus.inactive')}
          </Text>
        </div>
      ),
    },
    {
      value: 'ARCHIVED',
      name: t('instructorStatus.archived'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('instructorStatus.archived')}
          </Text>
        </div>
      ),
    },
  ];
  // Set the date value
  const defaultDate: RangeValue<DateValue> = useMemo(() => {
    return {
      start: filters['createdAt']?.value[0] as DateValue,
      end: filters['createdAt']?.value[1] as DateValue,
    };
  }, [filters]);

  const classStore = useClassStore();

  // Runs when the api call is successful
  const onSuccessfulApiCall = (data: TData) => {
    // Handle both AxiosResponse wrapped data and direct array response
    const classesData = data?.classes?.data ?? data?.classes ?? [];
    classStore.setClasses(Array.isArray(classesData) ? classesData : []);
  };

  // Runs when the api call fails
  const onErrorApiCall = () => {
    showError(t('toast.errors.loadError'), { title: t('error') });
  };

  // Use Query to await al api branches and classes
  const { refetch, data, error } = useQuery({
    queryKey: [QUERY_KEYS.FILTER_DATA],
    queryFn: async () => {
      const classes = await classApi.getAll();
      return {
        classes,
      };
    },
    enabled: false,
  });

  // Handle success with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (data) {
      onSuccessfulApiCall(data);
    }
  }, [data]);

  // Handle error with useEffect (TanStack Query v5 pattern)
  useEffect(() => {
    if (error) {
      onErrorApiCall();
    }
  }, [error, showError, t]);

  // Get the classes from the class store and map them to the class options
  const classOptions: MultiSelectOption[] = classStore.classes.map((item) => ({
    value: item.id,
    name: item.name,
    label: item.name,
    category: item.category,
  }));

  useEffect(() => {
    if (!classStore.classes.length) {
      refetch();
    }
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* REGISTRATION DATE */}
      <div>
        <Text className="mb-1.5 text-sm font-medium text-gray-700">
          {t('forms.labels.registrationDate')}
        </Text>
        <DateRangePicker
          aria-label={t('forms.labels.registrationDate')}
          onChange={(date) => {
            updateFilter('createdAt', [date?.start, date?.end], 'date');
          }}
          value={defaultDate as any}
          visibleMonths={1}
        />
      </div>

      {/* FILTER DATA BY STATUS */}
      <div>
        <Text className="mb-1.5 text-sm font-medium text-gray-700">
          {t('forms.labels.status')}
        </Text>
        <Select
          withCheckBox
          name="status"
          placeholder={t('forms.placeholders.selectStatus')}
          aria-label="status-select-filter"
          options={statusOptions}
          selectionMode="multiple"
          value={filters['status']?.value}
          selectedKeys={filters['status']?.value}
          onChange={(e) => {
            updateFilter('status', e as any[], 'array');
          }}
          className="w-full"
          withChips
        />
      </div>

      {/* CLASS FILTER */}
      <div>
        <Text className="mb-1.5 text-sm font-medium text-gray-700">
          {t('forms.labels.class')}
        </Text>
        <MultiSelect
          withCheckbox
          withSection
          searchable
          multiple
          clearable
          withChips
          placeholder={t('forms.placeholders.selectClass')}
          options={classOptions}
          value={(filters['class']?.value as string[]) ?? []}
          onChange={(values) =>
            updateFilter('class', values as string[], 'array')
          }
          className="w-full"
          disablePortal
        />
      </div>

      {/* RESET BUTTON */}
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
    </div>
  );
}
