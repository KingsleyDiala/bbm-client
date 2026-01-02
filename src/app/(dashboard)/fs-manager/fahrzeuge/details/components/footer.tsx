'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useSafeBack } from '@/hooks/use-safe-back';
import dynamic from 'next/dynamic';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Skeleton } from '@/components/ui/skeleton';

const UpdateVehicleForm = dynamic(
  () => import('../../create-edit/components/container'),
  { ssr: false }
);

const Footer = (props: {
  vehicle?: TVehicle;
  onClose?: VoidFunction;
  isLoading?: boolean;
}) => {
  const { t } = useCommonTranslation();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useStackedModal();

  const handleUpdate = () => {
    openModal(
      <UpdateVehicleForm vehicle={props.vehicle} onClose={closeModal} />,
      {
        size: '5xl',
      }
    );
  };

  return (
    <div className="flex h-[80px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm">
      <div className="mt-3 flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.isLoading ? (
          <Skeleton className="h-10 w-[110px] rounded-md" />
        ) : (
          props.vehicle && (
            <Button variant="flat" onClick={handleUpdate}>
              {t('edit')}
            </Button>
          )
        )}
      </div>
    </div>
  );
};

export default Footer;
