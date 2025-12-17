'use client';

import { PiArrowLineDownBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { useStackedModal } from './modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

type ExportButtonProps = {
  modalView: React.ReactNode;
};

export default function UploadButton({ modalView }: ExportButtonProps) {
  const { openModal } = useStackedModal();
  const { t } = useCommonTranslation();
  return (
    <Button
      variant="solid"
      color="primary"
      className="mt-4 w-full @lg:mt-0 @lg:w-auto "
      onClick={() =>
        openModal(modalView, {
          noPadding: true,
          size: 'xl',
        })
      }
    >
      <PiArrowLineDownBold className="me-1.5 h-[17px] w-[17px]" />
      {t('fileUpload.upload')}
    </Button>
  );
}
