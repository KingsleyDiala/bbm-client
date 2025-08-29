'use client';

import { PiArrowLineUpBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { exportToCSV } from '@/utils/export-to-csv';
import { useModal } from './modal-views/use-modal';
import AlertComponent from '@/components/alert';
import { useTranslations } from 'next-intl';

type ExportButtonProps = {
  data: unknown[];
  header: string;
  fileName: string;
  className?: string;
  variant?: 'text' | 'outline' | 'solid' | 'flat' | undefined;
  disabled?: boolean;
  color?:
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'info'
    | 'success'
    | 'warning'
    | undefined;
};

export default function ExportButton({
  data,
  header,
  fileName,
  className,
  variant = 'outline',
  disabled,
  color = 'DEFAULT',
}: ExportButtonProps) {
  const { openModal, closeModal } = useModal();
  const t = useTranslations('dashboard');

  const openConfirmation = () => {
    openModal({
      view: (
        <AlertComponent
          title={t('export.title')}
          description={t('export.description', { count: data.length })}
          actionButton={{
            label: t('export.confirmButton'),
            color: 'primary',
            onClick: async () => {
              exportToCSV(data, header, fileName);
              closeModal();
            },
          }}
          cancelButton={{
            label: t('export.cancelButton'),
            onClick: () => closeModal(),
          }}
        />
      ),
    });
  };
  return (
    <Button
      disabled={disabled}
      variant={variant}
      color={color}
      onClick={openConfirmation}
      className={cn(className)}
    >
      <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
      {t('export.button')}
    </Button>
  );
}
