'use client';

import { useMemo, useState, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { HeaderCell } from '@/components/ui/table';
import { Loader } from '@/components/ui/loader';
import ControlledTable from '@/components/controlled-table';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useTranslations } from 'next-intl';
import { format, formatDuration, intervalToDuration } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  PiPlayDuotone,
  PiEyeDuotone,
  PiCheckCircleDuotone,
  PiWarningCircleDuotone,
  PiXCircleDuotone,
  PiClockDuotone,
} from 'react-icons/pi';
import { FilterState, useTable } from '@/hooks/use-table';
import { useColumn } from '@/hooks/use-column';
import {
  useReconciliationRuns,
  useTriggerReconciliation,
} from '@/hooks/api/use-reconciliation';
import {
  ReconciliationRun,
  ReconciliationRunStatus,
  ReconciliationRunType,
  ReconciliationTrigger,
} from '@/types/reconciliation';
import RunDetailDrawer from './detail-drawer';

// ============================================================================
// TYPES
// ============================================================================

interface RunsTableProps {
  className?: string;
}

interface RunFilterState extends FilterState {
  status: { type: 'array'; value: string[] };
  run_type: { type: 'array'; value: string[] };
}

// Initial filter state
const filterState: RunFilterState = {
  status: { type: 'array', value: [] },
  run_type: { type: 'array', value: [] },
};

// ============================================================================
// BADGE HELPERS
// ============================================================================

function StatusBadge({ status }: { status: ReconciliationRunStatus }) {
  const t = useTranslations('reconciliation');
  const colorMap: Record<
    ReconciliationRunStatus,
    'success' | 'warning' | 'danger' | 'info'
  > = {
    [ReconciliationRunStatus.COMPLETED]: 'success',
    [ReconciliationRunStatus.COMPLETED_WITH_ERRORS]: 'warning',
    [ReconciliationRunStatus.RUNNING]: 'info',
    [ReconciliationRunStatus.FAILED]: 'danger',
  };

  const iconMap: Record<ReconciliationRunStatus, JSX.Element> = {
    [ReconciliationRunStatus.COMPLETED]: (
      <PiCheckCircleDuotone className="h-3.5 w-3.5" />
    ),
    [ReconciliationRunStatus.COMPLETED_WITH_ERRORS]: (
      <PiWarningCircleDuotone className="h-3.5 w-3.5" />
    ),
    [ReconciliationRunStatus.RUNNING]: (
      <PiClockDuotone className="h-3.5 w-3.5" />
    ),
    [ReconciliationRunStatus.FAILED]: (
      <PiXCircleDuotone className="h-3.5 w-3.5" />
    ),
  };

  return (
    <Badge color={colorMap[status]} variant="flat" size="sm" className="gap-1">
      {iconMap[status]}
      {t(`runStatus.${status}` as any)}
    </Badge>
  );
}

function RunTypeBadge({ type }: { type: ReconciliationRunType }) {
  const t = useTranslations('reconciliation');

  return (
    <Badge variant="outline" size="sm">
      {t(`runTypes.${type}` as any)}
    </Badge>
  );
}

function TriggerBadge({ trigger }: { trigger: ReconciliationTrigger }) {
  const t = useTranslations('reconciliation');

  return (
    <Badge variant="flat" color="secondary" size="sm">
      {t(`triggers.${trigger}` as any)}
    </Badge>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function formatDurationMs(ms: number | null): string {
  if (!ms) return '-';

  const duration = intervalToDuration({ start: 0, end: ms });

  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;

  return formatDuration(duration, {
    format: ['minutes', 'seconds'],
    locale: de,
  });
}

// ============================================================================
// COLUMNS
// ============================================================================

function getColumns({
  sortConfig,
  onHeaderCellClick,
  onViewDetails,
  t,
  tCommon,
}: {
  sortConfig?: { key: string; direction: string };
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onViewDetails: (run: ReconciliationRun) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
}) {
  return [
    {
      title: (
        <HeaderCell
          title={tCommon('status')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
          }
        />
      ),
      dataIndex: 'status',
      key: 'status',
      width: 150,
      onHeaderCell: () => onHeaderCellClick('status'),
      render: (value: ReconciliationRunStatus) => (
        <StatusBadge status={value} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={tCommon('type')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'run_type'
          }
        />
      ),
      dataIndex: 'run_type',
      key: 'run_type',
      width: 120,
      onHeaderCell: () => onHeaderCellClick('run_type'),
      render: (value: ReconciliationRunType) => <RunTypeBadge type={value} />,
    },
    {
      title: <HeaderCell title={tCommon('trigger')} />,
      dataIndex: 'triggered_by',
      key: 'triggered_by',
      width: 120,
      render: (value: ReconciliationTrigger) => (
        <TriggerBadge trigger={value} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={tCommon('entitiesCount')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'entities_checked'
          }
        />
      ),
      dataIndex: 'entities_checked',
      key: 'entities_checked',
      width: 100,
      onHeaderCell: () => onHeaderCellClick('entities_checked'),
      render: (value: number) => (
        <Text className="font-medium">{value.toLocaleString('de-DE')}</Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('discrepancies.title')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'discrepancies_found'
          }
        />
      ),
      dataIndex: 'discrepancies_found',
      key: 'discrepancies_found',
      width: 130,
      onHeaderCell: () => onHeaderCellClick('discrepancies_found'),
      render: (value: number) => (
        <Text
          className={value > 0 ? 'font-medium text-red-600' : 'text-gray-500'}
        >
          {value}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tCommon('duration')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'duration_ms'
          }
        />
      ),
      dataIndex: 'duration_ms',
      key: 'duration_ms',
      width: 100,
      onHeaderCell: () => onHeaderCellClick('duration_ms'),
      render: (value: number | null) => (
        <Text className="text-gray-600">{formatDurationMs(value)}</Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={tCommon('startedAt')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'started_at'
          }
        />
      ),
      dataIndex: 'started_at',
      key: 'started_at',
      width: 160,
      onHeaderCell: () => onHeaderCellClick('started_at'),
      render: (value: string) => (
        <Text className="text-sm text-gray-600">
          {format(new Date(value), 'dd.MM.yyyy HH:mm', { locale: de })}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={tCommon('actionsColumn')} />,
      dataIndex: 'action',
      key: 'action',
      width: 80,
      render: (_: unknown, record: ReconciliationRun) => (
        <Tooltip
          size="sm"
          content={() => t('actions.viewDetails')}
          placement="top"
          color="invert"
        >
          <span>
            <ActionIcon
              variant="outline"
              size="sm"
              onClick={() => onViewDetails(record)}
            >
              <PiEyeDuotone className="h-4 w-4" />
            </ActionIcon>
          </span>
        </Tooltip>
      ),
    },
  ];
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function ReconciliationRunsTable({ className }: RunsTableProps) {
  const [pageSize, setPageSize] = useState(15);
  const t = useTranslations('reconciliation');
  const tCommon = useTranslations('common');

  // State for drawer
  const [selectedRun, setSelectedRun] = useState<ReconciliationRun | null>(
    null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Fetch runs
  const { data: runsResponse, isLoading: isQueryLoading } =
    useReconciliationRuns();
  const runs = useMemo(() => runsResponse?.runs || [], [runsResponse?.runs]);

  // Trigger reconciliation mutation
  const {
    mutate: triggerReconciliation,
    isPending: isTriggering,
    progress,
  } = useTriggerReconciliation();

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const onHeaderCellClick = (value: string) => ({
    onClick: () => {
      handleSort(value);
    },
  });

  const onViewDetails = useCallback((run: ReconciliationRun) => {
    setSelectedRun(run);
    setDrawerOpen(true);
  }, []);

  // ============================================================================
  // FILTER LOGIC
  // ============================================================================

  const applyFilters = useCallback(
    (data: ReconciliationRun[], filters: FilterState, _searchTerm: string) => {
      return data.filter((run) => {
        // Filter by status
        const statusFilter = filters.status?.value;
        if (
          statusFilter &&
          Array.isArray(statusFilter) &&
          statusFilter.length > 0
        ) {
          if (!statusFilter.includes(run.status)) {
            return false;
          }
        }

        // Filter by run type
        const runTypeFilter = filters.run_type?.value;
        if (
          runTypeFilter &&
          Array.isArray(runTypeFilter) &&
          runTypeFilter.length > 0
        ) {
          if (!runTypeFilter.includes(run.run_type)) {
            return false;
          }
        }

        return true;
      });
    },
    []
  );

  // ============================================================================
  // TABLE HOOK
  // ============================================================================

  const {
    isLoading,
    tableData,
    currentPage,
    totalItems,
    handlePaginate,
    sortConfig,
    handleSort,
    handleSearch,
    isFiltered,
    // Unused but may be needed for future filter UI
    filters: _filters,
    updateFilter: _updateFilter,
    handleReset: _handleReset,
    searchTerm,
  } = useTable(runs, pageSize, applyFilters, filterState);

  // ============================================================================
  // COLUMNS
  // ============================================================================

  const columns = useMemo(
    () =>
      getColumns({
        sortConfig: sortConfig as { key: string; direction: string },
        onHeaderCellClick,
        onViewDetails,
        t: t as (key: string) => string,
        tCommon: tCommon as (key: string) => string,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sortConfig?.key, sortConfig?.direction, onViewDetails, t, tCommon]
  );

  const { visibleColumns, checkedColumns, setCheckedColumns } =
    useColumn(columns);

  // ============================================================================
  // LOADING STATE
  // ============================================================================

  if (isQueryLoading && runs.length === 0) {
    return (
      <div className="flex h-[400px] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  const columnMinWidth = visibleColumns.reduce(
    (acc, col) => acc + (col.width || 0),
    200
  );

  return (
    <>
      <div className={className}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Title as="h5" className="text-lg font-semibold">
              {t('runs.title')}
            </Title>
            <Text className="text-gray-500">{t('runs.description')}</Text>
          </div>
          <Button
            color="primary"
            onClick={() => triggerReconciliation()}
            disabled={isTriggering || !!progress}
            className="gap-2"
          >
            {isTriggering || progress ? (
              <Loader size="sm" />
            ) : (
              <PiPlayDuotone className="h-4 w-4" />
            )}
            {t('runs.newRun')}
          </Button>
        </div>

        {/* Progress indicator */}
        {progress && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-center gap-3">
              <Loader size="sm" />
              <div className="flex-1">
                <Text className="font-medium">{t('runs.running')}</Text>
                <Text className="text-sm text-gray-600">
                  {progress.entitiesChecked} {t('runs.entitiesChecked')} •{' '}
                  {progress.percentComplete}%
                </Text>
              </div>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progress.percentComplete}%` }}
              />
            </div>
          </div>
        )}

        <ControlledTable
          isLoading={isLoading || isQueryLoading}
          data={tableData}
          scroll={{ x: columnMinWidth }}
          // @ts-expect-error - ControlledTable columns type
          columns={visibleColumns}
          showLoadingText
          variant="classic"
          rowKey={(record) => record.id}
          className="w-full text-sm"
          paginatorOptions={{
            pageSize,
            setPageSize,
            total: totalItems,
            current: currentPage,
            onChange: (page: number) => handlePaginate(page),
          }}
          filterOptions={{
            searchTerm,
            onSearchClear: () => handleSearch(''),
            onSearchChange: (event) => handleSearch(event.target.value),
            hasSearched: isFiltered,
            columns,
            checkedColumns,
            setCheckedColumns,
          }}
        />
      </div>

      {/* Detail Drawer */}
      <RunDetailDrawer
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelectedRun(null);
        }}
        run={selectedRun}
      />
    </>
  );
}
