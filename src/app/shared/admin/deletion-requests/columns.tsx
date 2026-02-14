'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import {
  Notification,
  isDeletionRequestMetadata,
} from '@/types/notifications';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiCheck, PiX, PiEye } from 'react-icons/pi';

export type DeletionRequestColumnsProps = {
  data: Notification[];
  onApprove: (notification: Notification) => void;
  onReject: (notification: Notification) => void;
  onView: (notification: Notification) => void;
  t: (key: string, values?: Record<string, any>) => string;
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

/**
 * Get the resolution status from notification metadata
 */
function getResolutionStatus(
  row: Notification,
  t: (key: string) => string
): { label: string; color: 'warning' | 'success' | 'danger' } {
  const metadata = row.metadata;
  if (isDeletionRequestMetadata(metadata) && metadata.resolvedAction) {
    if (metadata.resolvedAction === 'approved') {
      return { label: t('status.approved'), color: 'success' };
    }
    return { label: t('status.rejected'), color: 'danger' };
  }
  return { label: t('status.pending'), color: 'warning' };
}

/**
 * Check if a deletion request has been resolved
 */
function isResolved(row: Notification): boolean {
  const metadata = row.metadata;
  return isDeletionRequestMetadata(metadata) && !!metadata.resolvedAction;
}

export const getColumns = ({
  onApprove,
  onReject,
  onView,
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
        <span className="line-clamp-2 text-sm text-gray-700">
          {metadata.reason}
        </span>
      ) : (
        <span className="text-sm italic text-gray-400">
          {t('noReasonProvided')}
        </span>
      );
    },
  },
  {
    title: <HeaderCell title={t('columns.status')} />,
    dataIndex: 'metadata',
    key: 'status',
    width: 120,
    render: (_: any, row: Notification) => {
      const status = getResolutionStatus(row, t);
      return (
        <Badge variant="flat" color={status.color}>
          {status.label}
        </Badge>
      );
    },
  },
  {
    title: <HeaderCell title={t('columns.actions')} className="justify-end" />,
    dataIndex: 'action',
    key: 'action',
    width: 180,
    render: (_: any, row: Notification) => {
      const metadata = row.metadata;
      const canProcess = isDeletionRequestMetadata(metadata);
      const resolved = isResolved(row);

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
          {canProcess && !resolved && (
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
                  className="hover:border-green-500 hover:bg-green-50 hover:text-green-600"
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
                  className="hover:border-red-500 hover:bg-red-50 hover:text-red-600"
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
