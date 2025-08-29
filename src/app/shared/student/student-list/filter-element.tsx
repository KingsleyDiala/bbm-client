'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import PriceField from '@/components/controlled-table/price-field';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import useBranchStore from 'store/fs-manager/stammdaten/branch-store';
import branchApi from '@/data/api/fs-manager/stammdaten/branch-api';
import toast from 'react-hot-toast';
import { useQuery } from 'react-query';
import classApi from '@/data/api/fs-manager/stammdaten/class-api';
import { useTranslations } from 'next-intl';

import useClassStore from 'store/fs-manager/class-store';
import { IFilterCriteria } from '@/hooks/use-table';
import useBenefactorStore from 'store/fs-manager/benefactors';
import benefactorApi from '@/data/api/fs-manager/benefactors-api';
import BenefactorField from '@/components/controlled-table/benefactor-field';
import { SelectOption } from '@/components/ui/select';
import Select from '@/components/ui/select-dropdown';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import useInstructorStore from 'store/fs-manager/instructors';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import priceListApi from '@/data/api/fs-manager/finSuite/price-list-api';
import trainingCourseApi from '@/data/api/fs-manager/stammdaten/training-course-api';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import { Badge, Text } from 'rizzui';
import usePaymentMethodStore from 'store/fs-manager/stammdaten/payment-methods-store';
import paymentMethodApi from '@/data/api/fs-manager/stammdaten/payment-method-api';
import { cn } from '@/lib/utils';
import { QUERY_KEYS } from '@/config/query-config';

interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | any[],
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean;
}

type StatusOption = { value: string; name: string; label: React.ReactNode };

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  limitFilters = false,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const t = useTranslations('common');
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const benefactorStore = useBenefactorStore();
  const instructorStore = useInstructorStore();
  const priceListStore = usePriceListStore();
  const courseStore = useTrainingCourseStore();
  const paymentMethodStore = usePaymentMethodStore();

  // Status options with translations
  const statusOptions: StatusOption[] = [
    {
      value: 'Aktiv',
      name: t('forms.options.active'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('forms.options.active')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Entwurf',
      name: t('forms.options.draft'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('forms.options.draft')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Inaktiv',
      name: t('forms.options.inactive'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('forms.options.inactive')}
          </Text>
        </div>
      ),
    },
    {
      value: 'Archiviert',
      name: t('forms.options.archived'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('forms.options.archived')}
          </Text>
        </div>
      ),
    },
  ];

  // Individual queries for each data type
  const branchQuery = useQuery(QUERY_KEYS.BRANCHES, () => branchApi.getAll(), {
    onSuccess: (data) => branchStore.setBranches(data.data ?? []),
    onError: () => toast.error(t('errors.loadingBranches')),
    enabled: !branchStore.branches.length,
  });

  const classQuery = useQuery(QUERY_KEYS.CLASSES, () => classApi.getAll(), {
    onSuccess: (data) => classStore.setClasses(data.data ?? []),
    onError: () => toast.error(t('errors.loadingClasses')),
    enabled: !classStore.classes.length,
  });

  const benefactorQuery = useQuery(
    QUERY_KEYS.BENEFACTORS,
    () => benefactorApi.getAll(),
    {
      onSuccess: (data) => benefactorStore.setBenefactors(data.data ?? []),
      onError: () => toast.error(t('errors.loadingBenefactors')),
      enabled: !benefactorStore.benefactors.length,
    }
  );

  const instructorQuery = useQuery(
    QUERY_KEYS.INSTRUCTORS,
    () => instructorApi.getAll(),
    {
      onSuccess: (data) => instructorStore.setInstructor(data.data ?? []),
      onError: () => toast.error(t('errors.loadingInstructors')),
      enabled: !instructorStore.instructors.length,
    }
  );

  const priceListQuery = useQuery(
    QUERY_KEYS.PRICE_LISTS,
    () => priceListApi.getAll(),
    {
      onSuccess: (data) => priceListStore.setPriceLists(data.data ?? []),
      onError: () => toast.error(t('errors.loadingPriceLists')),
      enabled: !priceListStore.priceLists.length,
    }
  );

  const courseQuery = useQuery(
    QUERY_KEYS.COURSES,
    () => trainingCourseApi.getAll(),
    {
      onSuccess: (data) => courseStore.setCourses(data.data ?? []),
      onError: () => toast.error(t('errors.loadingCourses')),
      enabled: !courseStore.courses.length,
    }
  );

  const paymentMethodQuery = useQuery(
    QUERY_KEYS.PAYMENT_METHODS,
    () => paymentMethodApi.getAll(),
    {
      onSuccess: (data) =>
        paymentMethodStore.setPaymentMethods(data.data ?? []),
      onError: () => toast.error(t('errors.loadingPaymentMethods')),
      enabled: !paymentMethodStore.paymentMethods.length,
    }
  );

  // Memoized filter options
  const branchOptions = useMemo<SelectOption[]>(
    () =>
      branchStore.branches
        .filter((b) => !b.archive_at)
        .map((branch) => ({
          value: branch.id,
          name: branch.name,
          label: branch.name,
        })),
    [branchStore.branches]
  );

  const classOptions = useMemo<SelectOption[]>(
    () =>
      classStore.classes
        .filter((c) => c.is_active && !c.archived_at)
        .map((item) => ({
          value: item.id,
          name: item.name,
          label: item.name,
          category: item.category,
        })),
    [classStore.classes]
  );

  const benefactorOptions = useMemo<SelectOption[]>(
    () =>
      benefactorStore.benefactors
        .filter((b) => !b.archived_at)
        .map((benefactor) => ({
          value: benefactor.id,
          name: benefactor.name,
          label: benefactor.name,
        })),
    [benefactorStore.benefactors]
  );

  const instructorOptions = useMemo<SelectOption[]>(
    () =>
      instructorStore.instructors.map((instructor) => ({
        value: instructor.id,
        name: `${instructor.first_name} ${instructor.last_name}`,
        label: `${instructor.first_name} ${instructor.last_name}`,
      })),
    [instructorStore.instructors]
  );

  const priceListOptions = useMemo<SelectOption[]>(
    () =>
      priceListStore.priceLists
        .filter((p) => !p.archived_at)
        .map((priceList) => ({
          value: priceList.id.toString(),
          name: priceList.name,
          label: priceList.name,
        })),
    [priceListStore.priceLists]
  );

  const courseOptions = useMemo<SelectOption[]>(
    () =>
      courseStore.courses
        .filter((c) => !c.archived_at)
        .map((course) => ({
          value: course.id.toString(),
          name: course.name,
          label: course.name,
        })),
    [courseStore.courses]
  );

  const paymentMethodOptions = useMemo<SelectOption[]>(
    () =>
      paymentMethodStore.paymentMethods
        .filter((p) => p.is_active && !p.archived_at)
        .map((method) => ({
          value: method.id,
          name: method.name,
          label: method.name,
        })),
    [paymentMethodStore.paymentMethods]
  );

  const defaultDate = useMemo<RangeValue<DateValue>>(
    () => ({
      start: filters['registration_date']?.value[0] as DateValue,
      end: filters['registration_date']?.value[1] as DateValue,
    }),
    [filters]
  );

  // Common select props
  const getSelectProps = (isMedium: boolean) => ({
    withCheckBox: true,
    withChips: true,
    selectionMode: 'multiple' as const,
    className: 'min-w-[200px]',
    ...(isMedium && {
      labelClassName: 'font-medium text-gray-700',
    }),
  });

  // Render individual filter component
  const renderFilter = (
    key: string,
    label: string,
    placeholder: string,
    options: SelectOption[],
    isLoading: boolean,
    filterKey: string = key,
    withSection: boolean = false
  ) => (
    <Select
      {...getSelectProps(isMediumScreen)}
      label={label}
      placeholder={placeholder}
      aria-label={`${label}-filter`}
      name={`${key}-filter`}
      options={options}
      isLoading={isLoading}
      disabled={!options.length}
      withSection={withSection}
      value={filters[filterKey]?.value}
      selectedKeys={filters[filterKey]?.value}
      onChange={(e) => updateFilter(filterKey, e as any[], 'array')}
      className={cn(
        key === 'branch'
          ? 'min-w-[320px]'
          : key === 'benefactor' || key === 'course' || key === 'paymentMethod'
          ? 'min-w-[330px]'
          : 'min-w-[200px]',
        key === 'instructor' && !label && 'min-w-[350px] max-w-[350px]'
      )}
    />
  );

  // Render filters based on limitFilters
  const renderFilters = () => {
    if (limitFilters) {
      return (
        <>
          <PriceField
            value={filters['balance']}
            onChange={(data) => updateFilter('balance', data, 'range')}
          />
          <DateRangePicker
            labelPlacement="outside-left"
            aria-label={t('forms.labels.registrationDate')}
            onChange={(date) =>
              updateFilter(
                'registration_date',
                [date?.start, date?.end],
                'date'
              )
            }
            value={defaultDate}
            visibleMonths={2}
            className="min-w-[250px]"
            {...(isMediumScreen && {
              label: t('forms.labels.registrationDate'),
              className: 'w-full',
            })}
          />
          {renderFilter(
            'instructor',
            '',
            t('forms.placeholders.selectInstructor'),
            instructorOptions,
            instructorQuery.isLoading
          )}
          {isFiltered && (
            <Button
              size="sm"
              onClick={handleReset}
              className="h-8 bg-gray-200/70"
              variant="flat"
            >
              <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />
              {t('actions.reset')}
            </Button>
          )}
        </>
      );
    }

    return (
      <>
        <PriceField
          label={t('forms.labels.balance')}
          value={filters['balance']}
          onChange={(data) => updateFilter('balance', data, 'range')}
        />
        <DateRangePicker
          label={t('forms.labels.registrationDate')}
          aria-label={t('forms.labels.registrationDate')}
          onChange={(date) =>
            updateFilter('registration_date', [date?.start, date?.end], 'date')
          }
          value={defaultDate}
          visibleMonths={2}
          className="min-w-[250px]"
          {...(isMediumScreen && { className: 'w-full' })}
        />
        {renderFilter(
          'instructor',
          t('forms.labels.instructor'),
          t('forms.placeholders.selectInstructor'),
          instructorOptions,
          instructorQuery.isLoading
        )}
        {renderFilter(
          'branch',
          t('forms.labels.branch'),
          t('forms.placeholders.selectBranch'),
          branchOptions,
          branchQuery.isLoading
        )}
        {renderFilter(
          'class',
          t('forms.labels.class'),
          t('forms.placeholders.selectClass'),
          classOptions,
          classQuery.isLoading,
          'class',
          true
        )}
        {renderFilter(
          'status',
          t('forms.labels.status'),
          t('forms.placeholders.selectStatus'),
          statusOptions,
          false // Static, no loading
        )}
        {renderFilter(
          'priceList',
          t('forms.labels.priceList'),
          t('forms.placeholders.selectPriceList'),
          priceListOptions,
          priceListQuery.isLoading
        )}
        <BenefactorField
          {...getSelectProps(isMediumScreen)}
          label={isMediumScreen ? t('forms.labels.benefactor') : undefined}
          placeholder={t('forms.placeholders.selectBenefactor')}
          aria-label={`${t('forms.labels.benefactor')}-filter`}
          name="benefactor-filter"
          options={benefactorOptions}
          isLoading={benefactorQuery.isLoading}
          disabled={!benefactorOptions.length}
          value={filters['benefactor']?.value}
          selectedKeys={filters['benefactor']?.value}
          onChange={(e) => updateFilter('benefactor', e as any[], 'array')}
          className="min-w-[330px]"
        />
        {renderFilter(
          'course',
          t('forms.labels.course'),
          t('forms.placeholders.selectCourse'),
          courseOptions,
          courseQuery.isLoading
        )}
        {renderFilter(
          'paymentMethod',
          t('forms.labels.paymentMethod'),
          t('forms.placeholders.selectPaymentMethod'),
          paymentMethodOptions,
          paymentMethodQuery.isLoading
        )}
        {isFiltered && (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />
            {t('actions.reset')}
          </Button>
        )}
      </>
    );
  };

  return <>{renderFilters()}</>;
}
