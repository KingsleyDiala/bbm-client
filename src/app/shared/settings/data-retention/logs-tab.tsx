'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  useRetentionLogs,
  useRetentionLogStats,
} from '@/hooks/api/use-retention';
import { Badge } from '@/components/ui/badge';
import Select, { SelectOption } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { PiCaretLeft, PiCaretRight } from 'react-icons/pi';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const ACTION_COLORS: Record<
  string,
  'success' | 'danger' | 'warning' | 'info' | 'primary'
> = {
  SOFT_DELETED: 'warning',
  HARD_DELETED: 'danger',
  ANONYMIZED: 'info',
  RESTORED: 'success',
  PURGED: 'primary',
  ARCHIVED: 'info',
};

const ENTITY_OPTIONS: SelectOption[] = [
  { value: '', name: '', label: 'Alle Entitäten' },
  { value: 'User', name: 'User', label: 'Benutzer' },
  { value: 'Account', name: 'Account', label: 'Konto' },
  { value: 'Student', name: 'Student', label: 'Fahrschüler' },
  {
    value: 'DrivingInstructor',
    name: 'DrivingInstructor',
    label: 'Fahrlehrer',
  },
  { value: 'Vehicle', name: 'Vehicle', label: 'Fahrzeug' },
  { value: 'Branch', name: 'Branch', label: 'Filiale' },
  { value: 'Session', name: 'Session', label: 'Sitzung' },
  { value: 'Lesson', name: 'Lesson', label: 'Fahrstunde' },
  { value: 'TrainingInvoice', name: 'TrainingInvoice', label: 'Rechnung' },
];

const ACTION_OPTIONS: SelectOption[] = [
  { value: '', name: '', label: 'Alle Aktionen' },
  { value: 'SOFT_DELETED', name: 'SOFT_DELETED', label: 'Soft-Gelöscht' },
  { value: 'HARD_DELETED', name: 'HARD_DELETED', label: 'Hart-Gelöscht' },
  { value: 'ANONYMIZED', name: 'ANONYMIZED', label: 'Anonymisiert' },
  { value: 'RESTORED', name: 'RESTORED', label: 'Wiederhergestellt' },
  { value: 'PURGED', name: 'PURGED', label: 'Bereinigt' },
  { value: 'ARCHIVED', name: 'ARCHIVED', label: 'Archiviert' },
];

const PAGE_SIZE = 20;

function StatsCards() {
  const t = useTranslations('retention');
  const { data: stats, isLoading } = useRetentionLogStats(30);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const actionStats = Object.entries(stats.byAction);
  const entityStats = Object.entries(stats.byEntity).slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Pending Deletions */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
        <p className="text-sm text-gray-500">
          {t('logs.stats.pendingDeletion')}
        </p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {stats.pendingDeletion}
        </p>
      </div>

      {/* By Action */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
        <p className="text-sm text-gray-500">{t('logs.stats.byAction')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {actionStats.map(([action, count]) => (
            <Badge
              key={action}
              variant="flat"
              color={ACTION_COLORS[action] || 'secondary'}
            >
              {t(`logs.actions.${action}`)}: {count}
            </Badge>
          ))}
        </div>
      </div>

      {/* By Entity */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
        <p className="text-sm text-gray-500">{t('logs.stats.byEntity')}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {entityStats.map(([entity, count]) => (
            <Badge key={entity} variant="flat" color="secondary">
              {t(`entities.${entity}`) || entity}: {count}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LogsTab() {
  const t = useTranslations('retention');
  const [entityFilter, setEntityFilter] = useState<string>('');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [offset, setOffset] = useState(0);

  const { data, isLoading, error } = useRetentionLogs({
    entityName: entityFilter || undefined,
    action: actionFilter || undefined,
    limit: PAGE_SIZE,
    offset,
  });

  const logs = data?.logs || [];
  const pagination = data?.pagination || {
    total: 0,
    limit: PAGE_SIZE,
    offset: 0,
  };

  const totalPages = Math.ceil(pagination.total / PAGE_SIZE);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  const handlePrevPage = () => {
    setOffset(Math.max(0, offset - PAGE_SIZE));
  };

  const handleNextPage = () => {
    if (offset + PAGE_SIZE < pagination.total) {
      setOffset(offset + PAGE_SIZE);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          {t('logs.stats.title')} ({t('logs.stats.period', { days: 30 })})
        </h3>
        <StatsCards />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="w-48">
          <Select
            label={t('logs.filters.entity')}
            options={ENTITY_OPTIONS}
            value={
              ENTITY_OPTIONS.find((o) => o.value === entityFilter) ||
              ENTITY_OPTIONS[0]
            }
            onChange={(option: SelectOption) => {
              setEntityFilter(String(option?.value || ''));
              setOffset(0);
            }}
          />
        </div>
        <div className="w-48">
          <Select
            label={t('logs.filters.action')}
            options={ACTION_OPTIONS}
            value={
              ACTION_OPTIONS.find((o) => o.value === actionFilter) ||
              ACTION_OPTIONS[0]
            }
            onChange={(option: SelectOption) => {
              setActionFilter(String(option?.value || ''));
              setOffset(0);
            }}
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-600">
          {t('errors.fetchLogsFailed')}
        </div>
      ) : logs.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center text-gray-500">
          {t('logs.noLogs')}
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.entity')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.entityId')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.action')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.deletedAt')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.purgedAt')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('logs.table.retentionDays')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-gray-0">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-medium text-gray-900">
                        {t(`entities.${log.entity_name}`) || log.entity_name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <code className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        {log.entity_id.substring(0, 8)}...
                      </code>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center">
                      <Badge
                        variant="flat"
                        color={ACTION_COLORS[log.action] || 'secondary'}
                      >
                        {t(`logs.actions.${log.action}`)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                      {format(new Date(log.deleted_at), 'dd.MM.yyyy HH:mm', {
                        locale: de,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center text-sm text-gray-500">
                      {log.purged_at
                        ? format(new Date(log.purged_at), 'dd.MM.yyyy HH:mm', {
                            locale: de,
                          })
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center">
                      <span className="text-sm text-gray-600">
                        {log.retention_days}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Zeige {offset + 1} bis{' '}
                {Math.min(offset + PAGE_SIZE, pagination.total)} von{' '}
                {pagination.total} Einträgen
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevPage}
                  disabled={offset === 0}
                >
                  <PiCaretLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-600">
                  Seite {currentPage} von {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={offset + PAGE_SIZE >= pagination.total}
                >
                  <PiCaretRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
