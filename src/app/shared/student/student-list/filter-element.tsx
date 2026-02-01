'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import PriceField from '@/components/controlled-table/price-field';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import useBranchStore from 'store/fs-manager/master-data/branch-store';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import useClassStore from 'store/fs-manager/class-store';
import { IFilterCriteria } from '@/hooks/use-table';
import useBenefactorStore from 'store/fs-manager/benefactors';
import BenefactorField from '@/components/controlled-table/benefactor-field';
import { SelectOption } from '@/components/ui/select';
import Select from '@/components/ui/select-dropdown';
import useInstructorStore from 'store/fs-manager/instructors';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import DateRangePicker from '@/components/ui/date-range-picker';
import { DateValue, RangeValue } from '@heroui/react';
import { Badge, Text } from 'rizzui';
import usePaymentMethodStore from 'store/fs-manager/master-data/payment-methods-store';
import { cn } from '@/lib/utils';
import studentFormDependenciesApi from '@/data/api/fs-manager/student-form-dependencies-api';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export interface FilterElementProps {
  isFiltered: boolean;
  filters: { [key: string]: any };
  updateFilter: (
    columnId: string,
    filterValue: string | boolean | any[] | Date,
    type: IFilterCriteria['type']
  ) => void;
  handleReset: () => void;
  limitFilters?: boolean;
  t?: (key: string) => string;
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
  const { showError } = useFeedbackModal();
  const branchStore = useBranchStore();
  const classStore = useClassStore();
  const benefactorStore = useBenefactorStore();
  const instructorStore = useInstructorStore();
  const priceListStore = usePriceListStore();
  const courseStore = useTrainingCourseStore();
  const paymentMethodStore = usePaymentMethodStore();

  // Status options with translations - using StudentStatus enum values
  const statusOptions: StatusOption[] = [
    {
      value: 'ACTIVE',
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
      value: 'INACTIVE',
      name: t('forms.options.inactive'),
      label: (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('forms.options.inactive')}
          </Text>
        </div>
      ),
    },
    {
      value: 'QUIT',
      name: t('studentStatus.quit'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('studentStatus.quit')}
          </Text>
        </div>
      ),
    },
    {
      value: 'TRANSFERRED_OUT',
      name: t('studentStatus.transferredOut'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-blue-400" renderAsDot />
          <Text className="ms-2 font-medium text-blue-600">
            {t('studentStatus.transferredOut')}
          </Text>
        </div>
      ),
    },
    {
      value: 'TRANSFERRED_IN',
      name: t('studentStatus.transferredIn'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-cyan-400" renderAsDot />
          <Text className="ms-2 font-medium text-cyan-600">
            {t('studentStatus.transferredIn')}
          </Text>
        </div>
      ),
    },
    {
      value: 'COMPLETED',
      name: t('studentStatus.completed'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-emerald-500" renderAsDot />
          <Text className="ms-2 font-medium text-emerald-700">
            {t('studentStatus.completed')}
          </Text>
        </div>
      ),
    },
    {
      value: 'SUSPENDED',
      name: t('studentStatus.suspended'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('studentStatus.suspended')}
          </Text>
        </div>
      ),
    },
    {
      value: 'ARCHIVED',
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

  // Fetch all filter dependencies in a single optimized API call
  // Shares cache with form component using the same query key
  const filterDependenciesQuery = useQuery({
    queryKey: ['STUDENT_DEPENDENCIES'], // Shared cache key with form component
    queryFn: studentFormDependenciesApi.getAll,
    staleTime: 5 * 60 * 1000, // Cache data for 5 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Handle success effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDependenciesQuery.data) {
      const data = filterDependenciesQuery.data.data.data;
      // Populate all stores with the fetched data
      branchStore.setBranches(data.branches ?? []);
      classStore.setClasses(data.classes ?? []);
      benefactorStore.setBenefactors(data.benefactors ?? []);
      instructorStore.setInstructor(data.instructors ?? []);
      priceListStore.setPriceLists(data.priceLists ?? []);
      courseStore.setCourses(data.trainingCourses ?? []);
      paymentMethodStore.setPaymentMethods(data.paymentMethods ?? []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterDependenciesQuery.data]);

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDependenciesQuery.error) {
      showError(t('errors.loadingFilterData'), { title: t('error') });
    }
  }, [filterDependenciesQuery.error, t, showError]);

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
            value={defaultDate as any}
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
            filterDependenciesQuery.isLoading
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
          value={defaultDate as any}
          visibleMonths={2}
          className="min-w-[250px]"
          {...(isMediumScreen && { className: 'w-full' })}
        />
        {renderFilter(
          'instructor',
          t('forms.labels.instructor'),
          t('forms.placeholders.selectInstructor'),
          instructorOptions,
          filterDependenciesQuery.isLoading
        )}
        {renderFilter(
          'branch',
          t('forms.labels.branch'),
          t('forms.placeholders.selectBranch'),
          branchOptions,
          filterDependenciesQuery.isLoading
        )}
        {renderFilter(
          'class',
          t('forms.labels.class'),
          t('forms.placeholders.selectClass'),
          classOptions,
          filterDependenciesQuery.isLoading,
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
          filterDependenciesQuery.isLoading
        )}
        <BenefactorField
          {...getSelectProps(isMediumScreen)}
          label={isMediumScreen ? t('forms.labels.benefactor') : undefined}
          placeholder={t('forms.placeholders.selectBenefactor')}
          aria-label={`${t('forms.labels.benefactor')}-filter`}
          name="benefactor-filter"
          options={benefactorOptions}
          isLoading={filterDependenciesQuery.isLoading}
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
          filterDependenciesQuery.isLoading
        )}
        {renderFilter(
          'paymentMethod',
          t('forms.labels.paymentMethod'),
          t('forms.placeholders.selectPaymentMethod'),
          paymentMethodOptions,
          filterDependenciesQuery.isLoading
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
