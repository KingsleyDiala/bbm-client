'use client';

import React from 'react';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { useTranslations, useLocale } from 'next-intl';
import { TStudent } from 'store/fs-manager/types';
import { ExpiredApplication } from '@/types/license-application';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { PiArrowClockwise, PiWarningCircle } from 'react-icons/pi';

interface ReapplyModalProps {
  student: TStudent;
  expiredApplications: ExpiredApplication[];
  onReapply: (classId: string) => void;
  isLoading: boolean;
  onClose: VoidFunction;
}

/**
 * Modal to display expired license applications and allow reapplying for classes.
 */
const ReapplyModal = ({
  student,
  expiredApplications,
  onReapply,
  isLoading,
  onClose,
}: ReapplyModalProps): JSX.Element => {
  const t = useTranslations('common');
  const locale = useLocale();
  const dateLocale = locale === 'de' ? de : enUS;

  // Filter to only show reapplyable applications
  const reapplyableApps = expiredApplications.filter((app) => app.can_reapply);

  return (
    <div className="m-auto w-full max-w-xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100">
          <PiWarningCircle className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {t('studentEntries.reapplyForClass')}
          </Title>
          <Text className="text-sm text-gray-500">
            {student.first_name} {student.last_name}
          </Text>
        </div>
      </div>

      <Text className="mb-4 text-gray-600">
        {t('studentEntries.reapplyDescription')}
      </Text>

      {reapplyableApps.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
          <Text className="text-gray-500">
            {t('studentEntries.noExpiredApplications')}
          </Text>
        </div>
      ) : (
        <div className="space-y-3">
          {reapplyableApps.map((app) => {
            const expiryDate = app.expiry_date
              ? format(new Date(app.expiry_date), 'dd.MM.yyyy', {
                  locale: dateLocale,
                })
              : '-';

            return (
              <div
                key={app.id}
                className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50 p-4"
              >
                <div>
                  <Text className="font-medium text-gray-900">
                    {t('forms.labels.class')}: {app.class_name}
                  </Text>
                  <Text className="text-sm text-orange-700">
                    {t('studentEntries.applicationExpired')}:{' '}
                    {expiryDate}
                  </Text>
                </div>
                <Button
                  variant="solid"
                  color="warning"
                  size="sm"
                  onClick={() => onReapply(app.class_id)}
                  isLoading={isLoading}
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  <PiArrowClockwise className="h-4 w-4" />
                  {t('studentEntries.reapplyForClass')}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          {t('cancel')}
        </Button>
      </div>
    </div>
  );
};

export default ReapplyModal;
