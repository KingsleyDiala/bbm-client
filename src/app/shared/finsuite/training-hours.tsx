'use client';

import { Button } from '@/components/ui/button';
import HorizontalFormBlockWrapper from './horiozontal-block';
import dynamic from 'next/dynamic';
import { useCustomModal as useModal } from '../modal-views/use-custom-modal';
import { PiPlusBold } from 'react-icons/pi';
import { usePathname, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { routes } from '@/config/routes';
import TrainingHoursTable from './training-hours/table';
import { useQuery } from '@tanstack/react-query';
import trainingHourApi from '@/data/api/fs-manager/finSuite/training-details';
import useTrainingHoursStore from 'store/fs-manager/finsuite/training-hours-store';
import { QUERY_KEYS } from '@/config/query-config';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/hooks/use-auth';
import { PERMISSIONS } from '@/data/api/helper/auth';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const TrainingHoursModalView = dynamic(
  () => import('./modal/create-edit-training-hours')
);

export default function TrainingHoursView() {
  const { openModal, closeModal } = useModal();
  const t = useTranslations('pages.trainingHours');
  const { can } = useAuth();
  const { showError } = useFeedbackModal();
  const [shouldOpenCreateModal, setShouldOpenCreateModal] =
    useState<boolean>(false);
  const [shouldOpenEditModal, setShouldOpenEditModal] =
    useState<boolean>(false);
  const [id, setId] = useState<string>('');
  const store = useTrainingHoursStore();
  const params = useParams();
  const pathname = usePathname();

  // RBAC permission check - training hours uses MANAGE_PAYMENTS
  const canManageTrainingHours = can.hasPermission(PERMISSIONS.MANAGE_PAYMENTS);

  const trainingQuery = useQuery({
    queryKey: [QUERY_KEYS.TRAINING_DETAILS],
    queryFn: trainingHourApi.getAll,
  });

  // Handle success (v5 pattern)
  useEffect(() => {
    if (trainingQuery.data) {
      store.setTrainingHours(trainingQuery.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trainingQuery.data]);

  // Handle error (v5 pattern)
  useEffect(() => {
    if (trainingQuery.error) {
      showError(t('fetchError'), { title: t('error') });
    }
  }, [trainingQuery.error, t, showError]);

  useEffect(() => {
    if (params['id']) {
      setId(params['id'][0]);
    }
  }, [params, pathname]);

  useEffect(() => {
    if (pathname === routes.fsManager.finSuite.trainingHours.create) {
      setShouldOpenCreateModal(true);
    } else {
      setShouldOpenCreateModal(false);
    }

    if (pathname === routes.fsManager.finSuite.trainingHours.update(id)) {
      setShouldOpenEditModal(true);
    } else {
      setShouldOpenEditModal(false);
    }
  }, [id]);

  useEffect(() => {
    if (shouldOpenCreateModal) {
      openModal({
        view: <TrainingHoursModalView />,
      });
    }
    if (shouldOpenEditModal) {
      const record = store.getTrainingHour(id);
      openModal({
        view: <TrainingHoursModalView trainingHour={record} />,
      });
    }
  }, [shouldOpenCreateModal, shouldOpenEditModal, params]);

  const onCreateTrainingHour = () => {
    openModal({
      view: <TrainingHoursModalView onClose={closeModal} />,
      size: 'xl',
    });
  };

  return (
    <div className="@container">
      {canManageTrainingHours && (
        <div className="col-span-2 mt-11 flex justify-end gap-4">
          <Button type="button" color="primary" onClick={onCreateTrainingHour}>
            <PiPlusBold className="me-1.5 h-4 w-4" />
            {t('createButton')}
          </Button>
        </div>
      )}
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('title')}
        description={t('description')}
        descriptionClassName="max-w-[500px]"
        className="border-0 pb-20"
      >
        <TrainingHoursTable
          className="mt-9 w-full @xs:col-span-full"
          data={store.trainingHours}
          isLoading={trainingQuery.isLoading}
          canEditItem={canManageTrainingHours}
          canDeleteItem={canManageTrainingHours}
          canArchiveItem={canManageTrainingHours}
        />
      </HorizontalFormBlockWrapper>
    </div>
  );
}
