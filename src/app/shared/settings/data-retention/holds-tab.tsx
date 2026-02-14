'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRetentionHolds, useReleaseHold } from '@/hooks/api/use-retention';
import { TRetentionHold } from '@/data/api/helper/retention';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Modal } from '@/components/ui/modal';
import {
  PiShieldCheck,
  PiPlus,
  PiWarning,
  PiLockSimple,
  PiLockSimpleOpen,
} from 'react-icons/pi';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import CheckboxComponent from '@/components/ui/checkbox-component';
import PlaceHoldModal from './place-hold-modal';

function HoldsTableSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export default function HoldsTab() {
  const t = useTranslations('retention');
  const [includeReleased, setIncludeReleased] = useState(false);
  const {
    data: holds,
    isLoading,
    error,
  } = useRetentionHolds({ includeReleased });
  const releaseHold = useReleaseHold();
  const { openModal } = useStackedModal();
  const [confirmRelease, setConfirmRelease] = useState<TRetentionHold | null>(
    null
  );

  const handlePlaceHold = () => {
    openModal(<PlaceHoldModal />, { size: 'lg' });
  };

  const handleReleaseHold = async () => {
    if (!confirmRelease) return;
    await releaseHold.mutateAsync(confirmRelease.id);
    setConfirmRelease(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t('holds.title')}
          </h3>
          <p className="text-sm text-gray-500">{t('holds.description')}</p>
        </div>
        <div className="flex items-center gap-5">
          <CheckboxComponent
            size="sm"
            checked={includeReleased}
            onChange={(value: boolean) => setIncludeReleased(value)}
            visibleLabel={t('holds.showReleased')}
          />
          <Button
            color="primary"
            onClick={handlePlaceHold}
            className="flex items-center gap-2"
          >
            <PiPlus className="h-4 w-4" />
            {t('holds.placeHold')}
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <HoldsTableSkeleton />
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-600">
          {t('errors.fetchHoldsFailed')}
        </div>
      ) : !holds || holds.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-gray-200 p-12 text-center">
          <PiShieldCheck className="mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">{t('holds.noHolds')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('holds.entityName')}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('holds.entityId')}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('holds.reason')}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('holds.placedAt')}
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('holds.status')}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                  {t('configTable.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-gray-0">
              {holds.map((hold) => (
                <tr
                  key={hold.id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-4">
                    <div className="flex items-center gap-2">
                      {hold.released_at ? (
                        <PiLockSimpleOpen className="h-4 w-4 text-gray-400" />
                      ) : (
                        <PiLockSimple className="h-4 w-4 text-amber-500" />
                      )}
                      <span className="font-medium text-gray-900">
                        {t(`entities.${hold.entity_name}`) || hold.entity_name}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                    {hold.entity_id ? (
                      <code className="rounded bg-gray-100 px-2 py-0.5 text-xs">
                        {hold.entity_id}
                      </code>
                    ) : (
                      <Badge variant="flat" color="warning">
                        {t('holds.allEntities')}
                      </Badge>
                    )}
                  </td>
                  <td className="max-w-xs truncate px-4 py-4 text-sm text-gray-700">
                    {hold.reason}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-500">
                    {format(new Date(hold.placed_at), 'dd.MM.yyyy HH:mm', {
                      locale: de,
                    })}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-center">
                    {hold.released_at ? (
                      <Badge variant="flat" color="secondary">
                        {t('holds.released')}
                      </Badge>
                    ) : (
                      <Badge variant="flat" color="warning">
                        {t('holds.active')}
                      </Badge>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    {!hold.released_at && (
                      <Button
                        variant="outline"
                        size="sm"
                        color="danger"
                        onClick={() => setConfirmRelease(hold)}
                        className="text-xs"
                      >
                        {t('holds.releaseHold')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Release Confirmation Modal */}
      <Modal
        isOpen={!!confirmRelease}
        onClose={() => setConfirmRelease(null)}
        size="sm"
      >
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-amber-100 p-2">
              <PiWarning className="h-6 w-6 text-amber-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('holds.releaseConfirmTitle')}
            </h2>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            {t('holds.releaseConfirmMessage')}
          </p>

          {confirmRelease && (
            <div className="mt-4 rounded-lg bg-gray-50 p-3">
              <p className="text-sm">
                <span className="font-medium">{t('holds.entityName')}:</span>{' '}
                {t(`entities.${confirmRelease.entity_name}`) ||
                  confirmRelease.entity_name}
              </p>
              <p className="mt-1 text-sm">
                <span className="font-medium">{t('holds.reason')}:</span>{' '}
                {confirmRelease.reason}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setConfirmRelease(null)}
              disabled={releaseHold.isPending}
            >
              {t('actions.cancel')}
            </Button>
            <Button
              color="danger"
              onClick={handleReleaseHold}
              isLoading={releaseHold.isPending}
            >
              {t('holds.releaseHold')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
