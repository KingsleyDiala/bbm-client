'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '@/app/shared/page-header';
import { Text, Title } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { QUERY_KEYS } from '@/config/query-config';
import { routes } from '@/config/routes';
import { auditLogsApi } from '@/data/api/audit/audit-logs-api';
import type { AuditLogEntry } from '@/types/audit-logs';
import ActivityLogFilters, { type ViewMode } from './activity-log-filters';
import ActivityLogEntryItem from './activity-log-entry';
import TablePagination from '@/components/controlled-table/table-pagination';
import { PiArrowCounterClockwiseBold } from 'react-icons/pi';

const PAGE_SIZE = 30;

function groupLogsByDay(
  logs: AuditLogEntry[],
  todayLabel: string,
  yesterdayLabel: string
): { label: string; logs: AuditLogEntry[] }[] {
  const groups: Map<string, AuditLogEntry[]> = new Map();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  logs.forEach((log) => {
    const logDate = new Date(log.created_at);
    logDate.setHours(0, 0, 0, 0);

    let label: string;
    if (logDate.getTime() === today.getTime()) {
      label = todayLabel;
    } else if (logDate.getTime() === yesterday.getTime()) {
      label = yesterdayLabel;
    } else {
      label = logDate.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }

    if (!groups.has(label)) {
      groups.set(label, []);
    }
    groups.get(label)!.push(log);
  });

  return Array.from(groups.entries()).map(([label, logs]) => ({
    label,
    logs,
  }));
}

export default function ActivityLogView() {
  const t = useTranslations('common.activityLog');
  const tCommon = useTranslations('common');

  // Filter state
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([
    null,
    null,
  ]);
  const [viewMode, setViewMode] = useState<ViewMode>('simple');
  const [currentPage, setCurrentPage] = useState(1);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setCurrentPage(1);
    }, 400);
  }, []);

  const isFiltered = !!(
    search ||
    action ||
    entity ||
    dateRange[0] ||
    dateRange[1]
  );

  const handleReset = useCallback(() => {
    setSearch('');
    setDebouncedSearch('');
    setAction('');
    setEntity('');
    setDateRange([null, null]);
    setCurrentPage(1);
  }, []);

  const handleActionChange = useCallback((value: string) => {
    setAction(value);
    setCurrentPage(1);
  }, []);

  const handleEntityChange = useCallback((value: string) => {
    setEntity(value);
    setCurrentPage(1);
  }, []);

  const handleDateRangeChange = useCallback(
    (range: [Date | null, Date | null]) => {
      setDateRange(range);
      setCurrentPage(1);
    },
    []
  );

  // Build query params
  const queryParams = useMemo(() => {
    const params: Record<string, any> = {
      limit: PAGE_SIZE,
      offset: (currentPage - 1) * PAGE_SIZE,
    };
    if (debouncedSearch) params.search = debouncedSearch;
    if (action) params.action = action;
    if (entity) params.entity = entity;
    if (dateRange[0]) params.startDate = dateRange[0].toISOString();
    if (dateRange[1]) params.endDate = dateRange[1].toISOString();
    return params;
  }, [currentPage, debouncedSearch, action, entity, dateRange]);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEYS.MY_ACTIVITY_LOGS, queryParams],
    queryFn: () => auditLogsApi.getMyAuditLogs(queryParams),
    staleTime: 2 * 60 * 1000,
    placeholderData: (previousData: any) => previousData,
  });

  const logs = data?.logs ?? [];
  const total = data?.total ?? 0;

  // Group logs by day
  const groupedLogs = useMemo(
    () =>
      groupLogsByDay(
        logs,
        t('timeline.today'),
        t('timeline.yesterday')
      ),
    [logs, t]
  );

  const pageHeader = {
    title: t('title'),
    breadcrumb: [
      { href: routes.home, name: 'Dashboard' },
      { name: t('title') },
    ],
  };

  return (
    <>
      <PageHeader
        title={pageHeader.title}
        breadcrumb={pageHeader.breadcrumb}
      />

      {/* Filters */}
      <div className="mb-6">
        <ActivityLogFilters
          search={search}
          onSearchChange={handleSearchChange}
          action={action}
          onActionChange={handleActionChange}
          entity={entity}
          onEntityChange={handleEntityChange}
          dateRange={dateRange}
          onDateRangeChange={handleDateRangeChange}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          isFiltered={isFiltered}
          onReset={handleReset}
        />
      </div>

      {/* Content */}
      <div className="rounded-lg border border-gray-200 bg-gray-0">
        {isLoading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : isError ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 p-6">
            <Text className="text-gray-500">
              {tCommon('errors.loadFailed')}
            </Text>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              <PiArrowCounterClockwiseBold className="me-1.5 h-4 w-4" />
              {tCommon('actions.retry')}
            </Button>
          </div>
        ) : logs.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center p-6">
            <Empty
              text={
                isFiltered
                  ? t('empty.noResults')
                  : t('empty.noActivity')
              }
            />
            <Text className="mt-2 text-sm text-gray-400">
              {isFiltered
                ? t('empty.noResultsDescription')
                : t('empty.noActivityDescription')}
            </Text>
          </div>
        ) : (
          <div className="p-4 sm:p-6">
            {/* Summary */}
            <div className="mb-4">
              <Text className="text-xs text-gray-400">
                {t('pagination.showing', {
                  from: (currentPage - 1) * PAGE_SIZE + 1,
                  to: Math.min(currentPage * PAGE_SIZE, total),
                  total,
                })}
              </Text>
            </div>

            {/* Timeline grouped by day */}
            {groupedLogs.map((group) => (
              <div key={group.label} className="mb-6 last:mb-0">
                <div className="sticky top-0 z-10 mb-2 bg-gray-0 py-1">
                  <Title
                    as="h6"
                    className="text-xs font-semibold uppercase tracking-wider text-gray-400"
                  >
                    {group.label}
                  </Title>
                </div>
                <div>
                  {group.logs.map((entry) => (
                    <ActivityLogEntryItem
                      key={entry.id}
                      entry={entry}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > PAGE_SIZE && (
        <TablePagination
          pageSize={PAGE_SIZE}
          total={total}
          current={currentPage}
          onChange={(page: number) => setCurrentPage(page)}
        />
      )}
    </>
  );
}
