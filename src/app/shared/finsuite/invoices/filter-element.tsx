'use client';

import React, { useMemo } from 'react';
import { PiTrashDuotone } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useMedia } from '@/hooks/use-media';
import { useTranslations } from 'next-intl';
import { IFilterCriteria } from '@/hooks/use-table';
import Select from '@/components/ui/select-dropdown';
import MultiSelect, { MultiSelectOption } from '@/components/ui/multi-select';
import DateRangePicker from '@/components/ui/date-range-picker';
import PriceField from '@/components/controlled-table/price-field';
import { DateValue, RangeValue } from '@heroui/react';
import { Badge, Text } from 'rizzui';
import {
  InvoiceStatus,
  InvoiceType,
  invoiceApiHelper,
} from '@/data/api/helper/fahrschule/invoice-data';
import { useQuery } from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

// ============================================================================
// TYPES
// ============================================================================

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

// ============================================================================
// COMPONENT
// ============================================================================

export default function FilterElement({
  isFiltered,
  filters,
  updateFilter,
  handleReset,
  limitFilters = false,
}: FilterElementProps) {
  const isMediumScreen = useMedia('(max-width: 1860px)', false);
  const t = useTranslations('invoice');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  // Fetch filter dependencies (students and benefactors) from dedicated endpoint
  const filterDependenciesQuery = useQuery({
    queryKey: ['INVOICE_FILTER_DEPENDENCIES'],
    queryFn: async () => {
      const response = await invoiceApiHelper.getFilterDependencies();
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  // Handle error effect for TanStack Query v5
  React.useEffect(() => {
    if (filterDependenciesQuery.error) {
      showError(tCommon('errors.loadingFilterData'), {
        title: tCommon('error'),
      });
    }
  }, [filterDependenciesQuery.error, tCommon, showError]);

  // Status options with badges - only commonly used statuses
  const statusOptions: StatusOption[] = [
    {
      value: InvoiceStatus.DRAFT,
      name: t('status.DRAFT'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('status.DRAFT')}
          </Text>
        </div>
      ),
    },
    {
      value: InvoiceStatus.SENT,
      name: t('status.SENT'),
      label: (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-700">
            {t('status.SENT')}
          </Text>
        </div>
      ),
    },
    {
      value: InvoiceStatus.PAID,
      name: t('status.PAID'),
      label: (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-700">
            {t('status.PAID')}
          </Text>
        </div>
      ),
    },
    {
      value: InvoiceStatus.OVERDUE,
      name: t('status.OVERDUE'),
      label: (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-700">
            {t('status.OVERDUE')}
          </Text>
        </div>
      ),
    },
    {
      value: InvoiceStatus.VOIDED,
      name: t('status.VOIDED'),
      label: (
        <div className="flex items-center">
          <Badge className="bg-gray-400" renderAsDot />
          <Text className="ms-2 font-medium text-gray-600">
            {t('status.VOIDED')}
          </Text>
        </div>
      ),
    },
  ];

  // Type options with badges - only document types in active use
  const typeOptions: StatusOption[] = [
    {
      value: InvoiceType.SERVICE,
      name: t('type.SERVICE'),
      label: (
        <Badge className="bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
          {t('type.SERVICE')}
        </Badge>
      ),
    },
    {
      value: InvoiceType.CREDIT_NOTE,
      name: t('type.CREDIT_NOTE'),
      label: (
        <Badge className="bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
          {t('type.CREDIT_NOTE')}
        </Badge>
      ),
    },
    {
      value: InvoiceType.REGISTRATION,
      name: t('type.REGISTRATION'),
      label: (
        <Badge className="bg-cyan-100 px-2 py-0.5 text-xs font-medium text-cyan-700">
          {t('type.REGISTRATION')}
        </Badge>
      ),
    },
    {
      value: InvoiceType.ADVANCE_PAYMENT,
      name: t('type.ADVANCE_PAYMENT'),
      label: (
        <Badge className="bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
          {t('type.ADVANCE_PAYMENT')}
        </Badge>
      ),
    },
    {
      value: InvoiceType.RECEIPT,
      name: t('type.RECEIPT'),
      label: (
        <Badge className="bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
          {t('type.RECEIPT')}
        </Badge>
      ),
    },
  ];

  // Student options with search support (for MultiSelect)
  const studentOptions = useMemo<MultiSelectOption[]>(
    () =>
      (filterDependenciesQuery.data?.students ?? []).map((student) => ({
        value: student.id,
        name: `${student.first_name} ${student.last_name}`,
        email: student.email ?? undefined,
        avatar: student.avatar ?? undefined,
      })),
    [filterDependenciesQuery.data?.students]
  );

  // Benefactor options with search support (for MultiSelect)
  const benefactorOptions = useMemo<MultiSelectOption[]>(
    () =>
      (filterDependenciesQuery.data?.benefactors ?? []).map((benefactor) => ({
        value: benefactor.id,
        name: benefactor.name,
        email: benefactor.email ?? undefined,
      })),
    [filterDependenciesQuery.data?.benefactors]
  );

  // Date range values
  const issueDateValue = useMemo<RangeValue<DateValue>>(
    () => ({
      start: filters['issue_date']?.value?.[0] as DateValue,
      end: filters['issue_date']?.value?.[1] as DateValue,
    }),
    [filters]
  );

  const dueDateValue = useMemo<RangeValue<DateValue>>(
    () => ({
      start: filters['due_date']?.value?.[0] as DateValue,
      end: filters['due_date']?.value?.[1] as DateValue,
    }),
    [filters]
  );

  const paidDateValue = useMemo<RangeValue<DateValue>>(
    () => ({
      start: filters['paid_at']?.value?.[0] as DateValue,
      end: filters['paid_at']?.value?.[1] as DateValue,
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

  // Render limited filters (inline on large screens)
  // Shows the most frequently used filters: Status, Type, and Due Date
  if (limitFilters) {
    return (
      <>
        <Select
          {...getSelectProps(isMediumScreen)}
          placeholder={t('filters.selectStatus')}
          aria-label="status-filter"
          name="status-filter"
          options={statusOptions}
          value={filters['status']?.value ?? []}
          onChange={(e) => updateFilter('status', e as any[], 'array')}
          className="min-w-[180px]"
        />
        <Select
          {...getSelectProps(isMediumScreen)}
          placeholder={t('filters.selectType')}
          aria-label="type-filter"
          name="type-filter"
          options={typeOptions}
          value={filters['invoice_type']?.value ?? []}
          onChange={(e) => updateFilter('invoice_type', e as any[], 'array')}
          className="min-w-[250px]"
        />
        <div className="flex shrink-0 items-center gap-2">
          <Text className="whitespace-nowrap text-sm text-gray-600">
            {t('filters.dueDate')}
          </Text>
          <DateRangePicker
            aria-label={t('filters.dueDate')}
            onChange={(date) =>
              updateFilter('due_date', [date?.start, date?.end], 'date')
            }
            value={dueDateValue as any}
            visibleMonths={2}
            className="w-auto"
          />
        </div>
        {isFiltered && (
          <Button
            size="sm"
            onClick={handleReset}
            className="h-8 bg-gray-200/70"
            variant="flat"
          >
            <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />
            {tCommon('actions.reset')}
          </Button>
        )}
      </>
    );
  }

  // Render full filters (in drawer)
  return (
    <>
      {/* Status Filter */}
      <Select
        {...getSelectProps(isMediumScreen)}
        label={t('filters.status')}
        placeholder={t('filters.selectStatus')}
        aria-label="status-filter"
        name="status-filter"
        options={statusOptions}
        value={filters['status']?.value ?? []}
        onChange={(e) => updateFilter('status', e as any[], 'array')}
        className="min-w-[200px]"
      />

      {/* Type Filter */}
      <Select
        {...getSelectProps(isMediumScreen)}
        label={t('filters.type')}
        placeholder={t('filters.selectType')}
        aria-label="type-filter"
        name="type-filter"
        options={typeOptions}
        value={filters['invoice_type']?.value ?? []}
        onChange={(e) => updateFilter('invoice_type', e as any[], 'array')}
        className="min-w-[200px]"
      />

      {/* Student Filter with MultiSelect */}
      <MultiSelect
        label={t('filters.student')}
        placeholder={t('filters.selectStudent')}
        options={studentOptions}
        value={(filters['student']?.value as string[]) ?? []}
        onChange={(values) =>
          updateFilter('student', values as string[], 'array')
        }
        multiple
        withChips
        searchable
        withCheckbox
        disablePortal
        isLoading={filterDependenciesQuery.isLoading}
        disabled={!studentOptions.length && !filterDependenciesQuery.isLoading}
        className="min-w-[250px]"
      />

      {/* Benefactor Filter with MultiSelect */}
      <MultiSelect
        withChips
        label={t('filters.benefactor')}
        placeholder={t('filters.selectBenefactor')}
        options={benefactorOptions}
        value={(filters['benefactor']?.value as string[]) ?? []}
        onChange={(values) =>
          updateFilter('benefactor', values as string[], 'array')
        }
        multiple
        disablePortal
        searchable
        withCheckbox
        isLoading={filterDependenciesQuery.isLoading}
        disabled={
          !benefactorOptions.length && !filterDependenciesQuery.isLoading
        }
        className="min-w-[250px]"
      />

      {/* Amount Range Filter */}
      <PriceField
        label={t('filters.amount')}
        value={filters['amount']}
        onChange={(data) => updateFilter('amount', data, 'range')}
      />

      {/* Issue Date Range Filter */}
      <DateRangePicker
        label={t('filters.issueDate')}
        aria-label={t('filters.issueDate')}
        onChange={(date) =>
          updateFilter('issue_date', [date?.start, date?.end], 'date')
        }
        value={issueDateValue as any}
        visibleMonths={2}
        className="min-w-[250px]"
        {...(isMediumScreen && { className: 'w-full' })}
      />

      {/* Due Date Range Filter */}
      <DateRangePicker
        label={t('filters.dueDate')}
        aria-label={t('filters.dueDate')}
        onChange={(date) =>
          updateFilter('due_date', [date?.start, date?.end], 'date')
        }
        value={dueDateValue as any}
        visibleMonths={2}
        className="min-w-[250px]"
        {...(isMediumScreen && { className: 'w-full' })}
      />

      {/* Paid Date Range Filter */}
      <DateRangePicker
        label={t('filters.paidDate')}
        aria-label={t('filters.paidDate')}
        onChange={(date) =>
          updateFilter('paid_at', [date?.start, date?.end], 'date')
        }
        value={paidDateValue as any}
        visibleMonths={2}
        className="min-w-[250px]"
        {...(isMediumScreen && { className: 'w-full' })}
      />

      {/* Reset Button */}
      {isFiltered && (
        <Button
          size="sm"
          onClick={handleReset}
          className="h-8 bg-gray-200/70"
          variant="flat"
        >
          <PiTrashDuotone className="me-1.5 h-[17px] w-[17px]" />
          {tCommon('actions.reset')}
        </Button>
      )}
    </>
  );
}
