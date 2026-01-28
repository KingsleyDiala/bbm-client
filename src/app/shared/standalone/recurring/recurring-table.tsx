'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import ControlledTable from '@/components/controlled-table';
import { useColumn } from '@/hooks/use-column';
import {
  useRecurringSchedules,
  useDeleteRecurringSchedule,
  usePauseRecurringSchedule,
  useResumeRecurringSchedule,
  useGenerateInvoiceFromSchedule,
} from '@/hooks/api/use-recurring-schedules';
import {
  RecurringScheduleWithRelations,
  RecurringScheduleStatus,
  RecurrenceFrequency,
  getFrequencyLabel,
  getStatusLabel,
  STATUS_COLORS,
} from '@/data/api/helper/standalone/recurring-data';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { Text } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import {
  PiEyeBold,
  PiPencilSimpleBold,
  PiPauseBold,
  PiPlayBold,
  PiFilePlusBold,
  PiTrash,
} from 'react-icons/pi';
import { HiDotsVertical } from 'react-icons/hi';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import FilterElement from './filter-element';
import { IFilterCriteria } from '@/hooks/use-table';
import { useRecurringViewModal } from './recurring-view-modal';
import TableFooter from '@/app/shared/table-footer';

// Dynamically import heavy dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

interface RecurringTableProps {
  businessId: string;
}

export default function RecurringTable({ businessId }: RecurringTableProps) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const { openRecurringView } = useRecurringViewModal();

  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  // Filter states
  const [filters, setFilters] = useState<{ [key: string]: any }>({
    status: { value: [] },
    frequency: { value: [] },
  });

  const { data, isLoading } = useRecurringSchedules({
    business_id: businessId,
    page: currentPage,
    limit: 1000, // Fetch all for client-side filtering
    search: search || undefined,
    // Don't send filters to API - we'll filter client-side for multi-select support
  });

  const deleteSchedule = useDeleteRecurringSchedule();
  const pauseSchedule = usePauseRecurringSchedule();
  const resumeSchedule = useResumeRecurringSchedule();
  const generateInvoice = useGenerateInvoiceFromSchedule();

  // Memoize filter arrays to prevent unnecessary re-renders
  const statusFilter = React.useMemo(
    () => (filters.status?.value as RecurringScheduleStatus[]) || [],
    [filters.status?.value]
  );

  const frequencyFilter = React.useMemo(
    () => (filters.frequency?.value as RecurrenceFrequency[]) || [],
    [filters.frequency?.value]
  );

  const allSchedules = React.useMemo(
    () => data?.schedules || [],
    [data?.schedules]
  );

  // Apply client-side filtering for multi-select support
  const filteredSchedules = React.useMemo(() => {
    let filtered = [...allSchedules];

    // Filter by status if any selected
    if (statusFilter.length > 0) {
      filtered = filtered.filter((schedule) =>
        statusFilter.includes(schedule.status)
      );
    }

    // Filter by frequency if any selected
    if (frequencyFilter.length > 0) {
      filtered = filtered.filter((schedule) =>
        frequencyFilter.includes(schedule.frequency as RecurrenceFrequency)
      );
    }

    return filtered;
  }, [allSchedules, statusFilter, frequencyFilter]);

  const schedules = filteredSchedules;
  const total = filteredSchedules.length;

  const handleDelete = useCallback(
    async (scheduleId: string) => {
      await deleteSchedule.mutateAsync({ scheduleId, businessId });
    },
    [deleteSchedule, businessId]
  );

  const handlePause = useCallback(
    async (scheduleId: string) => {
      await pauseSchedule.mutateAsync({ scheduleId, businessId });
    },
    [pauseSchedule, businessId]
  );

  const handleResume = useCallback(
    async (scheduleId: string) => {
      await resumeSchedule.mutateAsync({ scheduleId, businessId });
    },
    [resumeSchedule, businessId]
  );

  const handleGenerate = useCallback(
    async (scheduleId: string) => {
      await generateInvoice.mutateAsync({ scheduleId, businessId });
    },
    [generateInvoice, businessId]
  );

  const updateFilter = useCallback(
    (
      columnId: string,
      filterValue: string | any[],
      type: IFilterCriteria['type']
    ) => {
      setFilters((prev) => ({
        ...prev,
        [columnId]: { value: filterValue, type },
      }));
      setCurrentPage(1); // Reset to first page when filtering
    },
    []
  );

  const handleReset = useCallback(() => {
    setFilters({
      status: { value: [] },
      frequency: { value: [] },
    });
    setSearch('');
    setCurrentPage(1);
  }, []);

  const isFiltered = statusFilter.length > 0 || frequencyFilter.length > 0;

  // Row selection handlers
  const handleRowSelect = useCallback((scheduleId: string) => {
    setSelectedRowKeys((prev) =>
      prev.includes(scheduleId)
        ? prev.filter((key) => key !== scheduleId)
        : [...prev, scheduleId]
    );
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedRowKeys(
      selectedRowKeys.length === schedules.length
        ? []
        : schedules.map((schedule) => schedule.id)
    );
  }, [selectedRowKeys.length, schedules]);

  // Helper to format currency
  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  }, []);

  // Helper to safely format dates
  const formatDate = useCallback((date: string | null | undefined): string => {
    if (!date) return '-';
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) return '-';
    return format(parsedDate, 'dd.MM.yyyy', { locale: de });
  }, []);

  const columns = React.useMemo(
    () => [
      {
        title: (
          <div className="ps-2">
            <CheckboxComponent
              label={t('table.selectAll')}
              onChange={handleSelectAll}
              checked={selectedRowKeys.length === schedules.length}
              value={selectedRowKeys.length === schedules.length}
              className="cursor-pointer"
            />
          </div>
        ),
        dataIndex: 'checked',
        key: 'checked',
        width: 60,
        render: (_: unknown, row: RecurringScheduleWithRelations) => (
          <div className="inline-flex ps-2">
            <CheckboxComponent
              className="cursor-pointer"
              checked={selectedRowKeys.includes(row.id)}
              value={selectedRowKeys.includes(row.id)}
              onChange={() => handleRowSelect(row.id)}
            />
          </div>
        ),
        fixed: 'left' as const,
      },
      {
        title: <HeaderCell title={t('recurring.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 280,
        render: (name: string, row: RecurringScheduleWithRelations) => (
          <div className="flex flex-col">
            <Text className="font-medium text-gray-900">{name}</Text>
            <Text className="text-xs text-gray-500">
              {row.customer?.display_name}
            </Text>
          </div>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.amount')} />,
        dataIndex: 'total_amount',
        key: 'total_amount',
        width: 130,
        render: (total_amount: number) => (
          <Text className="font-medium text-gray-900">
            {formatCurrency(total_amount || 0)}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.frequency')} />,
        dataIndex: 'frequency',
        key: 'frequency',
        width: 150,
        render: (frequency: string) => (
          <Text className="text-gray-700">
            {getFrequencyLabel(frequency as any)}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.lastRun')} />,
        dataIndex: 'last_run_date',
        key: 'last_run_date',
        width: 120,
        render: (date: string | null) => (
          <Text className="text-gray-700">{formatDate(date)}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.nextRun')} />,
        dataIndex: 'next_run_date',
        key: 'next_run_date',
        width: 120,
        render: (date: string | null) => (
          <Text className="text-gray-700">{formatDate(date)}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.runCount')} />,
        dataIndex: 'run_count',
        key: 'run_count',
        width: 100,
        render: (count: number, row: RecurringScheduleWithRelations) => (
          <Text className="text-gray-700">
            {count || 0}
            {row.max_runs ? ` / ${row.max_runs}` : ''}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.status')} />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: RecurringScheduleStatus) => (
          <Badge variant="flat" color={STATUS_COLORS[status]}>
            {getStatusLabel(status)}
          </Badge>
        ),
      },
      {
        title: <></>,
        dataIndex: 'id',
        key: 'actions',
        width: 100,
        fixed: 'right',
        render: (id: string, row: RecurringScheduleWithRelations) => {
          // Build dropdown items based on status
          const actionItems = [
            // Edit - always visible
            {
              title: t('actions.edit'),
              description: t('recurring.actions.editDesc'),
              startContent: <PiPencilSimpleBold className={iconClasses} />,
              onClick: () =>
                router.push(`${routes.invoice.home}/recurring/${id}/edit`),
              color: 'primary' as const,
            },
            // Generate Invoice - only for ACTIVE or PAUSED
            ...(row.status === RecurringScheduleStatus.ACTIVE ||
            row.status === RecurringScheduleStatus.PAUSED
              ? [
                  {
                    title: t('recurring.actions.generate'),
                    description: t('recurring.actions.generateDesc'),
                    startContent: <PiFilePlusBold className={iconClasses} />,
                    onClick: () => handleGenerate(id),
                    color: 'primary' as const,
                  },
                ]
              : []),
            // Pause/Resume based on status
            ...(row.status === RecurringScheduleStatus.ACTIVE
              ? [
                  {
                    title: t('recurring.actions.pause'),
                    description: t('recurring.actions.pauseDesc'),
                    startContent: <PiPauseBold className={iconClasses} />,
                    onClick: () => handlePause(id),
                    color: 'primary' as const,
                  },
                ]
              : []),
            ...(row.status === RecurringScheduleStatus.PAUSED
              ? [
                  {
                    title: t('recurring.actions.resume'),
                    description: t('recurring.actions.resumeDesc'),
                    startContent: <PiPlayBold className={iconClasses} />,
                    onClick: () => handleResume(id),
                    color: 'primary' as const,
                  },
                ]
              : []),
          ];

          // Build danger zone items (delete)
          const dangerItems =
            row.status !== RecurringScheduleStatus.CANCELLED &&
            row.status !== RecurringScheduleStatus.COMPLETED
              ? [
                  {
                    title: t('actions.delete'),
                    description: t('confirmations.deleteSchedule'),
                    startContent: (
                      <PiTrash className={cn(iconClasses, 'text-danger')} />
                    ),
                    onClick: () => handleDelete(id),
                    className: 'text-danger',
                    color: 'danger' as const,
                  },
                ]
              : [];

          // Build sections
          const sections = [
            {
              title: t('actions.actions'),
              dropdownItems: actionItems,
            },
            ...(dangerItems.length > 0
              ? [
                  {
                    title: t('actions.dangerZone'),
                    dropdownItems: dangerItems,
                  },
                ]
              : []),
          ];

          return (
            <div className="flex items-center justify-end gap-3 pe-3">
              <Tooltip
                size="sm"
                content={() => t('actions.view')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => openRecurringView(id, businessId)}
                  className="hover:!border-primary hover:text-primary"
                >
                  <PiEyeBold className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
              <DropdownMenuComponent
                button={
                  <Tooltip
                    size="sm"
                    content={() => t('actions.actions')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      tag="span"
                      size="sm"
                      variant="outline"
                      className="cursor-pointer hover:!border-primary hover:text-primary"
                    >
                      <HiDotsVertical className="h-4 w-4 opacity-60" />
                    </ActionIcon>
                  </Tooltip>
                }
                section={sections}
              />
            </div>
          );
        },
      },
    ],
    [
      t,
      router,
      handleDelete,
      handlePause,
      handleResume,
      handleGenerate,
      formatCurrency,
      formatDate,
      handleRowSelect,
      handleSelectAll,
      selectedRowKeys,
      schedules,
      openRecurringView,
      businessId,
    ]
  );

  // Default visible columns: Checkbox, Name, Amount, Frequency, Last Run, Next Run, Run Count, Status
  const defaultVisibleColumns = [
    'checked', // checkbox column
    'name',
    'total_amount', // amount column from backend
    'frequency',
    'last_run_date',
    'next_run_date',
    'run_count',
    'status',
    'id', // actions column
  ];

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(
    columns as any,
    'recurring-schedules',
    defaultVisibleColumns
  );

  return (
    <ControlledTable
      variant="modern"
      data={schedules}
      isLoading={isLoading}
      showLoadingText={true}
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total,
        current: currentPage,
        onChange: (page: number) => setCurrentPage(page),
      }}
      filterOptions={{
        searchTerm: search,
        onSearchClear: () => setSearch(''),
        onSearchChange: (event) => setSearch(event.target.value),
        hasSearched: !!search,
        columns,
        checkedColumns,
        setCheckedColumns,
      }}
      filterElement={
        <FilterElement
          isFiltered={isFiltered}
          filters={filters}
          updateFilter={updateFilter}
          handleReset={handleReset}
        />
      }
      tableFooter={
        <TableFooter checkedItems={selectedRowKeys}>
          {/* Additional actions can be added here if needed */}
        </TableFooter>
      }
      className={cn(
        'overflow-hidden rounded-md border border-gray-200 text-sm shadow-sm',
        '[&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:h-60',
        '[&_.rc-table-placeholder_.rc-table-expanded-row-fixed>div]:justify-center',
        '[&_.rc-table-row:last-child_td.rc-table-cell]:border-b-0',
        '[&_thead.rc-table-thead]:border-t-0'
      )}
    />
  );
}
