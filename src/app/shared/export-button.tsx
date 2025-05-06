'use client';

import { PiArrowLineUpBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { exportToCSV } from '@/utils/export-to-csv';
import { useModal } from './modal-views/use-modal';
import AlertComponent from '@/components/alert';

type ExportButtonProps = {
  data: unknown[];
  header: string;
  fileName: string;
  className?: string;
  variant?: 'text' | 'outline' | 'solid' | 'flat' | undefined;
  disabled?: boolean;
};

export default function ExportButton({
  data,
  header,
  fileName,
  className,
  variant = 'outline',
  disabled,
}: ExportButtonProps) {
  const { openModal, closeModal } = useModal();

  const openConfirmation = () => {
    openModal({
      view: (
        <AlertComponent
          title="Daten exportieren"
          description={`Die ausgewählten Daten (${data.length}) werden in den Standardspeicher des Browsers exportiert. Möchtest du fortfahren?`}
          actionButton={{
            label: 'Exportieren',
            color: 'primary',
            onClick: () => {
              exportToCSV(data, header, fileName);
              closeModal();
            },
          }}
          cancelButton={{
            label: 'Abbrechen',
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
      onClick={openConfirmation}
      className={cn(
        'w-full @lg:w-auto',
        !disabled && 'hover:!border-primary hover:text-primary',
        className
      )}
    >
      <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px]" />
      Exportieren
    </Button>
  );
}
