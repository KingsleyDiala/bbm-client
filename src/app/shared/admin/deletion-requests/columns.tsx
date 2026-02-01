'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import {
  Notification,
  NotificationPriority,
  isDeletionRequestMetadata,
} from '@/types/notifications';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiCheck, PiX, PiEye } from 'react-icons/pi';
import cn from '@/utils/class-names';

export type DeletionRequestColumnsProps = {
  data: Notification[];
  onApprove: (notification: Notification) => void;
  onReject: (notification: Notification) => void;
  onView: (notification: Notification) => void;
  isApproving: boolean;
  isRejecting: boolean;
  t: (key: string, values?: Record<string, any>) => string;
};

const getPriorityBadge = (
  priority: NotificationPriority,
  t: (key: string) => string
) => {
  const priorityConfig: Record<
    NotificationPriority,
    { color: 'danger' | 'warning' | 'info' | 'secondary'; label: string }
  > = {
    [NotificationPriority.URGENT]: {
      color: 'danger',
      label: t('priority.urgent'),
    },
    [NotificationPriority.HIGH]: {
      color: 'warning',
      label: t('priority.high'),
    },
    [NotificationPriority.NORMAL]: {
      color: 'info',
      label: t('priority.normal'),
    },
    [NotificationPriority.LOW]: {
      color: 'secondary',
      label: t('priority.low'),
    },
  };

  const config = priorityConfig[priority] || priorityConfig.NORMAL;

  return (
    <Badge variant="flat" color={config.color}>
      {config.label}
    </Badge>
  );
};

const getUserTypeBadge = (
  userType: 'student' | 'instructor',
  t: (key: string) => string
) => {
  return (
    <Badge variant="flat" color={userType === 'student' ? 'info' : 'success'}>
      {userType === 'student'
        ? t('userType.student')
        : t('userType.instructor')}
    </Badge>
  );
};

export const getColumns = ({
  onApprove,
  onReject,
  onView,
  isApproving,
  isRejecting,
  t,
}: DeletionRequestColumnsProps) => [
  {
    title: <HeaderCell title={t('columns.user')} />,
    dataIndex: 'metadata',
    key: 'user',
    width: 220,
    render: (_: any, row: Notification) => {
      const metadata = row.metadata;
      if (!isDeletionRequestMetadata(metadata)) {
        return <span className="text-gray-500">-</span>;
      }
      return (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-gray-1000">
            {metadata.userName}
          </span>
          <span className="text-xs text-gray-500">{metadata.userEmail}</span>
        </div>
      );
    },
  },
  {
    title: <HeaderCell title={t('columns.type')} />,
    dataIndex: 'metadata',
    key: 'userType',
    width: 120,
    render: (_: any, row: Notification) => {
      const metadata = row.metadata;
      if (!isDeletionRequestMetadata(metadata)) {
        return <span className="text-gray-500">-</span>;
      }
      return getUserTypeBadge(metadata.userType, t);
    },
  },
  {
    title: <HeaderCell title={t('columns.requestDate')} />,
    dataIndex: 'created_at',
    key: 'created_at',
    width: 150,
    render: (value: string) => (
      <span className="text-sm text-gray-700">
        {format(new Date(value), 'dd.MM.yyyy HH:mm', { locale: de })}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('columns.reason')} />,
    dataIndex: 'metadata',
    key: 'reason',
    width: 250,
    render: (_: any, row: Notification) => {
      const metadata = row.metadata;
      if (!isDeletionRequestMetadata(metadata)) {
        return <span className="text-gray-500">-</span>;
      }
      return metadata.reason ? (
        <Tooltip content={() => metadata.reason} placement="top">
          <span className="line-clamp-2 cursor-help text-sm text-gray-700">
            {metadata.reason}
          </span>
        </Tooltip>
      ) : (
        <span className="text-sm italic text-gray-400">
          {t('noReasonProvided')}
        </span>
      );
    },
  },
  {
    title: <HeaderCell title={t('columns.priority')} />,
    dataIndex: 'priority',
    key: 'priority',
    width: 100,
    render: (value: NotificationPriority) => getPriorityBadge(value, t),
  },
  {
    title: <HeaderCell title={t('columns.status')} />,
    dataIndex: 'is_read',
    key: 'status',
    width: 100,
    render: (isRead: boolean) => (
      <Badge variant="flat" color={isRead ? 'secondary' : 'warning'}>
        {isRead ? t('status.reviewed') : t('status.pending')}
      </Badge>
    ),
  },
  {
    title: <HeaderCell title={t('columns.actions')} className="justify-end" />,
    dataIndex: 'action',
    key: 'action',
    width: 180,
    render: (_: any, row: Notification) => {
      const metadata = row.metadata;
      const canProcess = isDeletionRequestMetadata(metadata);

      return (
        <div className="flex items-center justify-end gap-2">
          <Tooltip
            content={() => t('actions.view')}
            placement="top"
            color="invert"
          >
            <ActionIcon size="sm" variant="outline" onClick={() => onView(row)}>
              <PiEye className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
          {canProcess && (
            <>
              <Tooltip
                content={() => t('actions.approve')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  color="success"
                  onClick={() => onApprove(row)}
                  disabled={isApproving || isRejecting}
                  className={cn(
                    'hover:border-green-500 hover:bg-green-50 hover:text-green-600',
                    isApproving && 'cursor-not-allowed opacity-50'
                  )}
                >
                  <PiCheck className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
              <Tooltip
                content={() => t('actions.reject')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  color="danger"
                  onClick={() => onReject(row)}
                  disabled={isApproving || isRejecting}
                  className={cn(
                    'hover:border-red-500 hover:bg-red-50 hover:text-red-600',
                    isRejecting && 'cursor-not-allowed opacity-50'
                  )}
                >
                  <PiX className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            </>
          )}
        </div>
      );
    },
  },
];
