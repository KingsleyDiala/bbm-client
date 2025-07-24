'use client';

import { PiArrowLineDownBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useCustomModal } from './modal-views/use-custom-modal';

type ExportButtonProps = {
  modalView: React.ReactNode;
};

export default function UploadButton({ modalView }: ExportButtonProps) {
  const { openModal } = useCustomModal();
  return (
    <Button
      variant="solid"
      color="primary"
      className="mt-4 w-full @lg:mt-0 @lg:w-auto "
      onClick={() =>
        openModal({
          view: modalView,
          noPadding: true,
          size: 'xl',
        })
      }
    >
      <PiArrowLineDownBold className="me-1.5 h-[17px] w-[17px]" />
      Hochladen
    </Button>
  );
}
