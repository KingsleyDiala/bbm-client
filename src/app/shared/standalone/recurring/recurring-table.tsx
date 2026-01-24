'use client';

import React, { useCallback, useState } from 'react';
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
  getFrequencyLabel,
  getStatusLabel,
  STATUS_COLORS,
} from '@/data/api/helper/standalone/recurring-data';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { Text } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import {
  PiEyeBold,
  PiPencilSimpleBold,
  PiPauseBold,
  PiPlayBold,
  PiFilePlusBold,
} from 'react-icons/pi';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import ActionPopover from '@/app/shared/delete-popover';

interface RecurringTableProps {
  businessId: string;
}

export default function RecurringTable({ businessId }: RecurringTableProps) {
  const t = useTranslations('standalone-invoice');
  const router = useRouter();
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useRecurringSchedules({
    business_id: businessId,
    page: currentPage,
    limit: pageSize,
    search: search || undefined,
  });

  const deleteSchedule = useDeleteRecurringSchedule();
  const pauseSchedule = usePauseRecurringSchedule();
  const resumeSchedule = useResumeRecurringSchedule();
  const generateInvoice = useGenerateInvoiceFromSchedule();

  const schedules = data?.schedules || [];
  const total = data?.total || 0;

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

  const columns = React.useMemo(
    () => [
      {
        title: <HeaderCell title={t('recurring.name')} />,
        dataIndex: 'name',
        key: 'name',
        width: 200,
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
        title: <HeaderCell title={t('recurring.frequency')} />,
        dataIndex: 'frequency',
        key: 'frequency',
        width: 150,
        render: (frequency: string) => (
          <Text className="text-gray-700">{getFrequencyLabel(frequency as any)}</Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.nextRun')} />,
        dataIndex: 'next_run_date',
        key: 'next_run_date',
        width: 150,
        render: (date: string | null) => (
          <Text className="text-gray-700">
            {date ? format(new Date(date), 'dd.MM.yyyy', { locale: de }) : '-'}
          </Text>
        ),
      },
      {
        title: <HeaderCell title={t('recurring.runCount')} />,
        dataIndex: 'run_count',
        key: 'run_count',
        width: 100,
        render: (count: number, row: RecurringScheduleWithRelations) => (
          <Text className="text-gray-700">
            {count}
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
        title: <HeaderCell title="" className="opacity-0" />,
        dataIndex: 'id',
        key: 'actions',
        width: 180,
        render: (id: string, row: RecurringScheduleWithRelations) => (
          <div className="flex items-center justify-end gap-2">
            <Tooltip content={() => t('actions.view')} placement="top">
              <ActionIcon
                size="sm"
                variant="outline"
                onClick={() => router.push(`${routes.invoice.home}/recurring/${id}`)}
              >
                <PiEyeBold className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <Tooltip content={() => t('actions.edit')} placement="top">
              <ActionIcon
                size="sm"
                variant="outline"
                onClick={() => router.push(`${routes.invoice.home}/recurring/${id}/edit`)}
              >
                <PiPencilSimpleBold className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            {row.status === RecurringScheduleStatus.ACTIVE && (
              <Tooltip content={() => t('recurring.actions.pause')} placement="top">
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => handlePause(id)}
                >
                  <PiPauseBold className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            )}
            {row.status === RecurringScheduleStatus.PAUSED && (
              <Tooltip content={() => t('recurring.actions.resume')} placement="top">
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => handleResume(id)}
                >
                  <PiPlayBold className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            )}
            {(row.status === RecurringScheduleStatus.ACTIVE ||
              row.status === RecurringScheduleStatus.PAUSED) && (
              <Tooltip content={() => t('recurring.actions.generate')} placement="top">
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => handleGenerate(id)}
                >
                  <PiFilePlusBold className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            )}
            <ActionPopover
              title={t('actions.delete')}
              description={t('confirmations.deleteSchedule')}
              onClick={() => handleDelete(id)}
            />
          </div>
        ),
      },
    ],
    [t, router, handleDelete, handlePause, handleResume, handleGenerate]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(columns as any);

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
