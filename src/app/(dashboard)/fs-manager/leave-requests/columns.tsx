'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import type { LeaveRequest, LeaveRequestStatus, BlockReason } from '@/data/api/helper/fahrschule/leave-request';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { PiCheck, PiX, PiEye } from 'react-icons/pi';

export type LeaveRequestColumnsProps = {
  data: LeaveRequest[];
  onApprove: (request: LeaveRequest) => void;
  onReject: (request: LeaveRequest) => void;
  onView: (request: LeaveRequest) => void;
  t: (key: string, values?: Record<string, any>) => string;
};

function getStatusBadge(
  status: LeaveRequestStatus,
  t: (key: string) => string
) {
  const config: Record<
    LeaveRequestStatus,
    { color: 'warning' | 'success' | 'danger' | 'secondary' }
  > = {
    PENDING: { color: 'warning' },
    APPROVED: { color: 'success' },
    REJECTED: { color: 'danger' },
    CANCELLED: { color: 'secondary' },
  };
  return (
    <Badge variant="flat" color={config[status]?.color ?? 'secondary'}>
      {t(`status.${status}`)}
    </Badge>
  );
}

function getLeaveTypeBadge(
  leaveType: BlockReason,
  t: (key: string) => string
) {
  const colorMap: Record<BlockReason, 'success' | 'danger' | 'info' | 'secondary'> = {
    VACATION: 'success',
    SICK_LEAVE: 'danger',
    PERSONAL_DAY: 'info',
    TRAINING: 'secondary',
    OTHER: 'secondary',
  };
  return (
    <Badge variant="flat" color={colorMap[leaveType] ?? 'secondary'}>
      {t(`leaveType.${leaveType}`)}
    </Badge>
  );
}

export const getColumns = ({
  onApprove,
  onReject,
  onView,
  t,
}: LeaveRequestColumnsProps) => [
  {
    title: <HeaderCell title={t('columns.instructor')} />,
    dataIndex: 'instructor',
    key: 'instructor',
    width: 200,
    render: (_: any, row: LeaveRequest) => {
      if (!row.instructor) {
        return <span className="text-gray-500">-</span>;
      }
      return (
        <span className="font-medium text-gray-1000">
          {row.instructor.first_name} {row.instructor.last_name}
        </span>
      );
    },
  },
  {
    title: <HeaderCell title={t('columns.leaveType')} />,
    dataIndex: 'leave_type',
    key: 'leave_type',
    width: 140,
    render: (_: any, row: LeaveRequest) => getLeaveTypeBadge(row.leave_type, t),
  },
  {
    title: <HeaderCell title={t('columns.dateRange')} />,
    dataIndex: 'start_date',
    key: 'dateRange',
    width: 200,
    render: (_: any, row: LeaveRequest) => (
      <span className="text-sm text-gray-700">
        {format(new Date(row.start_date), 'dd.MM.yyyy', { locale: de })}
        {' – '}
        {format(new Date(row.end_date), 'dd.MM.yyyy', { locale: de })}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('columns.days')} />,
    dataIndex: 'total_days',
    key: 'total_days',
    width: 80,
    render: (value: number) => (
      <span className="text-sm font-medium text-gray-1000">{value}</span>
    ),
  },
  {
    title: <HeaderCell title={t('columns.notes')} />,
    dataIndex: 'notes',
    key: 'notes',
    width: 200,
    render: (value: string | null) =>
      value ? (
        <span className="line-clamp-2 text-sm text-gray-700">{value}</span>
      ) : (
        <span className="text-sm italic text-gray-400">
          {t('noNotesProvided')}
        </span>
      ),
  },
  {
    title: <HeaderCell title={t('columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (_: any, row: LeaveRequest) => getStatusBadge(row.status, t),
  },
  {
    title: <HeaderCell title={t('columns.createdAt')} />,
    dataIndex: 'created_at',
    key: 'created_at',
    width: 140,
    render: (value: string) => (
      <span className="text-sm text-gray-700">
        {format(new Date(value), 'dd.MM.yyyy HH:mm', { locale: de })}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell title={t('columns.actions')} className="justify-end" />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 160,
    render: (_: any, row: LeaveRequest) => {
      const isPending = row.status === 'PENDING';

      return (
        <div className="flex items-center justify-end gap-2">
          <Tooltip
            content={() => t('actions.view')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              onClick={() => onView(row)}
            >
              <PiEye className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
          {isPending && (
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
