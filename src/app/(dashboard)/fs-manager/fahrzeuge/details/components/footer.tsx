'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useSafeBack } from '@/hooks/use-safe-back';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';

const UpdateVehicleForm = dynamic(
  () => import('../../create-edit/components/container'),
  { ssr: false }
);

const Footer = (props: { vehicle?: TVehicle; onClose?: VoidFunction }) => {
  const { t } = useCommonTranslation();
  const safeBack = useSafeBack();
  const { openModal, closeModal } = useCustomModal();
  const theme = useTheme();

  const handleUpdate = () => {
    openModal({
      view: <UpdateVehicleForm vehicle={props.vehicle} onClose={closeModal} />,
      size: '5xl',
      className: 'max-w-[1600px]',
      isDismissible: false,
      backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    });
  };

  return (
    <div className="flex h-[70px] items-center justify-end overflow-hidden border-t border-gray-200 text-sm">
      <div className="mt-3 flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => (props.onClose ? props.onClose() : safeBack())}
        >
          {t('dialogs.buttons.close')}
        </Button>

        {props.vehicle && (
          <Button variant="flat" onClick={handleUpdate}>
            {t('edit')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default Footer;
