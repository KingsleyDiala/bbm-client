'use client';

import { Title, Text } from '@/components/ui/text';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import TrashIcon from '@/components/icons/trash';
import { PiTrashFill } from 'react-icons/pi';
import {
  PiArchiveBoxLight,
  PiArchiveBoxFill,
  PiInfo,
  PiInfoFill,
  PiCheckCircle,
  PiCheckCircleFill,
} from 'react-icons/pi';
import { MdRestorePage } from 'react-icons/md';
import { MdSettingsBackupRestore } from 'react-icons/md';
import { Tooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useAuth } from '@/hooks/use-auth';
import { PermissionType } from '@/data/api/helper/auth';

type DeletePopoverProps = {
  title: string;
  description: string;
  onClick: () => void;
  variant?: 'delete' | 'archive' | 'info' | 'restore' | 'success';
  children?: React.ReactNode;
  placement?:
    | 'left'
    | 'right'
    | 'top'
    | 'bottom'
    | 'bottom-end'
    | 'bottom-start'
    | 'top-end'
    | 'top-start';
  /** Optional permission check - hides popover if user lacks this permission */
  permission?: PermissionType;
};

export default function ActionPopover({
  title,
  description,
  onClick,
  variant = 'delete',
  children,
  placement = 'left',
  permission,
}: DeletePopoverProps) {
  const { t } = useCommonTranslation();
  const { can } = useAuth();

  // If permission is specified and user lacks it, don't render
  if (permission && !can.hasPermission(permission)) {
    return null;
  }

  return (
    <Popover
      placement={placement}
      className="z-50"
      content={({ setOpen }) => (
        <div className="w-56 pb-2 pt-1 text-left rtl:text-right">
          <Title
            as="h6"
            className="mb-0.5 flex items-start text-sm text-gray-700 sm:items-center"
          >
            {getPopupIcon(variant)} {title}
          </Title>
          <Text className="mb-2 leading-relaxed text-gray-500">
            {description}
          </Text>
          {variant !== 'info' && (
            <div className="flex items-center justify-end">
              <Button
                size="sm"
                className="me-1.5 h-7"
                onClick={() => {
                  onClick();
                  setOpen(false);
                }}
              >
                {t('yes')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7"
                onClick={() => setOpen(false)}
              >
                {t('no')}
              </Button>
            </div>
          )}
        </div>
      )}
    >
      {children ? (
        <span>{children}</span>
      ) : (
        <ActionIcon
          size="sm"
          variant="outline"
          aria-label={'Delete Item'}
          className={cn(
            variant === 'restore' && 'hover:!border-success hover:text-success',
            variant === 'delete' && 'hover:!border-danger hover:text-danger',
            variant === 'archive' && 'hover:!border-warning hover:text-warning',
            variant === 'info' && 'hover:!border-info hover:text-info',
            variant === 'success' && 'hover:!border-success hover:text-success'
          )}
        >
          <Tooltip
            size="sm"
            content={() => title}
            placement="top"
            color="invert"
          >
            <div>
              <GetIcon variant={variant} />
            </div>
          </Tooltip>
        </ActionIcon>
      )}
    </Popover>
  );
}

// Get icon
function GetIcon({ variant }: { variant: string }) {
  switch (variant) {
    case 'delete':
      return <TrashIcon className="h-4 w-4" />;
    case 'archive':
      return <PiArchiveBoxLight className="h-4 w-4" />;
    case 'info':
      return <PiInfo className="h-4 w-4" />;
    case 'restore':
      return <MdSettingsBackupRestore className="h-4 w-4" />;
    case 'success':
      return <PiCheckCircle className="h-4 w-4" />;
    default:
      return <TrashIcon className="h-4 w-4" />;
  }
}

// Get popup icon
function getPopupIcon(value: string) {
  switch (value) {
    case 'delete':
      return <PiTrashFill className="me-1 h-[17px] w-[17px]" />;
    case 'archive':
      return <PiArchiveBoxFill className="me-1 h-[17px] w-[17px]" />;
    case 'info':
      return <PiInfoFill className="me-1 h-[17px] w-[17px]" />;
    case 'restore':
      return <MdRestorePage className="me-1 h-[17px] w-[17px]" />;
    case 'success':
      return (
        <PiCheckCircleFill className="me-1 h-[17px] w-[17px] text-green-500" />
      );
    default:
      return <PiTrashFill className="me-1 h-[17px] w-[17px]" />;
  }
}
