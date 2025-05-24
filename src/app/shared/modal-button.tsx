'use client';

import { PiPlusBold } from 'react-icons/pi';

import { Button, type ButtonProps } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useCustomModal } from './modal-views/use-custom-modal';
import { useTheme } from 'next-themes';

interface ModalButtonProps extends ButtonProps {
  label?: string;
  className?: string;
  customSize?: string;
  icon?: React.ReactNode;
  view: React.ReactNode;
  modalClassName?: string;
  color?:
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'info'
    | 'success'
    | 'warning';
}

export default function ModalButton({
  label = 'Neu anlegen',
  className,
  customSize = '500px',
  view,
  modalClassName,
  icon = <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />,
  ...rest
}: ModalButtonProps) {
  const { openModal } = useCustomModal();
  const theme = useTheme();
  return (
    <Button
      color="primary"
      className={cn(
        'mt-5 w-full text-xs capitalize @lg:w-auto sm:text-sm lg:mt-0',
        className
      )}
      onClick={() =>
        openModal({
          view,
          className: cn(`max-w-[${customSize}]`, modalClassName),
          backdrop: theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
        })
      }
      {...rest}
    >
      {icon}
      {label}
    </Button>
  );
}
