'use client';

import { useTranslations } from 'next-intl';
import { useRetentionConfigs } from '@/hooks/api/use-retention';
import { TRetentionConfig } from '@/data/api/helper/retention';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PiPencilSimple, PiCheck, PiX, PiPackage } from 'react-icons/pi';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import EditConfigModal from './edit-config-modal';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

function ConfigTableSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
        >
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-6 w-20" />
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-6 w-16" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BooleanBadge({ value }: { value: boolean }) {
  return value ? (
    <Badge variant="flat" color="success" className="flex items-center gap-1">
      <PiCheck className="h-3 w-3" />
    </Badge>
  ) : (
    <Badge variant="flat" color="secondary" className="flex items-center gap-1">
      <PiX className="h-3 w-3" />
    </Badge>
  );
}

function CategoryBadge({ category }: { category: string }) {
  const t = useTranslations('retention');

  const colorMap: Record<string, 'primary' | 'success' | 'warning' | 'info'> = {
    user: 'primary',
    financial: 'success',
    operational: 'warning',
    audit: 'info',
  };

  return (
    <Badge variant="flat" color={colorMap[category] || 'secondary'}>
      {t(`categories.${category}`)}
    </Badge>
  );
}

export default function ConfigsTab() {
  const t = useTranslations('retention');
  const { data: configs, isLoading, error } = useRetentionConfigs(true);
  const { openModal } = useStackedModal();

  const handleEditConfig = (config: TRetentionConfig) => {
    openModal(<EditConfigModal config={config} />, { size: 'lg' });
  };

  if (isLoading) {
    return <ConfigTableSkeleton />;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-600">
        {t('errors.fetchConfigsFailed')}
      </div>
    );
  }

  if (!configs || configs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 p-12 text-center">
        <PiPackage className="mb-4 h-12 w-12 text-gray-300" />
        <p className="text-gray-500">{t('empty.configs')}</p>
      </div>
    );
  }

  // Group configs by category
  const groupedConfigs = configs.reduce(
    (acc, config) => {
      const category = config.category;
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(config);
      return acc;
    },
    {} as Record<string, TRetentionConfig[]>
  );

  return (
    <div className="space-y-8">
      {Object.entries(groupedConfigs).map(([category, categoryConfigs]) => (
        <div key={category}>
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
            <CategoryBadge category={category} />
          </h3>

          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.entity')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.softDeleteDays')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.archiveDays')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.minRetentionDays')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.allowHardDelete')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.requiresAnonymization')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.pendingCount')}
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.lastCleanup')}
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    {t('configTable.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-gray-0">
                {categoryConfigs.map((config) => (
                  <tr
                    key={config.id}
                    className="transition-colors hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-4 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {t(`entities.${config.entity_name}`) ||
                            config.display_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {config.entity_name}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <span className="font-semibold text-gray-900">
                        {config.soft_delete_days}
                      </span>
                      <span className="ml-1 text-sm text-gray-500">
                        {config.soft_delete_days === 1 ? 'Tag' : 'Tage'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      {config.archive_days ? (
                        <>
                          <span className="font-medium text-blue-600">
                            {config.archive_days}
                          </span>
                          <span className="ml-1 text-sm text-gray-500">
                            {config.archive_days === 1 ? 'Tag' : 'Tage'}
                          </span>
                        </>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      {config.min_retention_days > 0 ? (
                        <span className="font-medium text-amber-600">
                          {config.min_retention_days}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <div className="flex justify-center">
                        <BooleanBadge value={config.allow_hard_delete} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <div className="flex justify-center">
                        <BooleanBadge value={config.requires_anonymization} />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      {config.pending_deletion_count !== undefined &&
                      config.pending_deletion_count > 0 ? (
                        <Badge variant="flat" color="danger">
                          {config.pending_deletion_count}
                        </Badge>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-center text-sm text-gray-500">
                      {config.last_cleanup_date ? (
                        format(
                          new Date(config.last_cleanup_date),
                          'dd.MM.yyyy',
                          {
                            locale: de,
                          }
                        )
                      ) : (
                        <span className="text-gray-400">
                          {t('configTable.never')}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <Button
                        variant="text"
                        size="sm"
                        onClick={() => handleEditConfig(config)}
                        className="text-gray-500 hover:text-primary"
                      >
                        <PiPencilSimple className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
