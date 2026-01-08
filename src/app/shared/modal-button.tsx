'use client';

import { PiPlusBold } from 'react-icons/pi';

import { Button, type ButtonProps } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useStackedModal } from './modal-views/modal-stack/use-modal-stack';
import { useAuth } from '@/hooks/use-auth';
import { PermissionType } from '@/data/api/helper/auth';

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
  /** Optional permission check - hides button if user lacks this permission */
  permission?: PermissionType;
  /** Whether to remove default padding from modal content. Defaults to true */
  noPadding?: boolean;
}

export default function ModalButton({
  label = 'Neu anlegen',
  className,
  customSize = '500px',
  view,
  modalClassName,
  icon = <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />,
  permission,
  noPadding = true,
  ...rest
}: ModalButtonProps) {
  const { openModal } = useStackedModal();
  const { can } = useAuth();

  // If permission is specified and user lacks it, don't render
  if (permission && !can.hasPermission(permission)) {
    return null;
  }
  return (
    <Button
      color="primary"
      className={cn(
        'mt-5 w-full text-xs @lg:w-auto sm:text-sm lg:mt-0',
        className
      )}
      onClick={() =>
        openModal(view, {
          className: cn(`max-w-[${customSize}]`, modalClassName),
          noPadding,
        })
      }
      {...rest}
    >
      {icon}
      {label}
    </Button>
  );
}
