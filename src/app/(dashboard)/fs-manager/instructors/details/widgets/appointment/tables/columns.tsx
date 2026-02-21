'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import DateCell from '@/components/ui/date-cell';
import { TTrainingAppointment } from 'store/fs-manager/types';
import { translateAppointmentType } from '@/app/(dashboard)/fs-manager/calendar/utils/translate-appointment-type';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';

function getStatusBadge(status: string, t: (key: string) => string) {
  const getConfig = () => {
    switch (status?.toUpperCase()) {
      case 'PLANNED':
        return { color: 'info' as const, textClass: 'text-blue-dark', label: t('appointmentStatus.planned') };
      case 'PENDING':
        return { color: 'warning' as const, textClass: 'text-orange-dark', label: t('appointmentStatus.pending') };
      case 'IN_PROGRESS':
        return { color: 'info' as const, textClass: 'text-blue-dark', label: t('statusMessages.inProgress') };
      case 'COMPLETED':
        return { color: 'success' as const, textClass: 'text-green-dark', label: t('appointmentStatus.completed') };
      case 'CANCELLED':
        return { color: 'danger' as const, textClass: 'text-red-dark', label: t('appointmentStatus.cancelled') };
      case 'PASSED':
        return { color: 'success' as const, textClass: 'text-green-dark', label: t('appointmentStatus.passed') };
      case 'FAILED':
        return { color: 'danger' as const, textClass: 'text-red-dark', label: t('appointmentStatus.failed') };
      case 'NO_SHOW':
        return { color: 'danger' as const, textClass: 'text-red-dark', label: t('appointmentStatus.missed') };
      default:
        return { color: undefined, className: 'bg-gray-400', textClass: 'text-gray-600', label: status };
    }
  };

  const config = getConfig();

  return (
    <div className="flex items-center">
      <Badge renderAsDot color={config.color} className={config.className} />
      <Text className={`ms-2 font-medium ${config.textClass}`}>{config.label}</Text>
    </div>
  );
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
};

export const getColumns = ({ sortConfig, onHeaderCellClick, t }: Columns) => {
  return [
    {
      title: (
        <HeaderCell
          title={t('forms.labels.startDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'end'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('start'),
      dataIndex: 'start',
      key: 'start',
      width: 200,
      render: (_: Date, row: TTrainingAppointment) => {
        return row.start ? <DateCell date={new Date(row.start)} /> : <Text>-</Text>;
      },
    },
    {
      title: (
        <HeaderCell
          title={t('forms.labels.endDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'end'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('end'),
      dataIndex: 'end',
      key: 'end',
      width: 200,
      render: (_: Date, row: TTrainingAppointment) => {
        return row.end ? <DateCell date={new Date(row.end)} /> : <Text>-</Text>;
      },
    },
    {
      title: (
        <HeaderCell
          sortable
          title={t('forms.labels.drive')}
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'type'
          }
        />
      ),
      dataIndex: 'type',
      key: 'type',
      width: 150,
      onHeaderCell: () => onHeaderCellClick('type'),
      render: (value: string) => (
        <Text className="font-medium text-gray-700">
          {translateAppointmentType(value, t)}
        </Text>
      ),
    },

    {
      title: (
        <HeaderCell
          sortable
          title={t('forms.labels.hours')}
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'units'
          }
        />
      ),
      dataIndex: 'units',
      key: 'units',
      width: 140,
      onHeaderCell: () => onHeaderCellClick('units'),
      render: (value: string) => (
        <Text className="ml-5 font-medium text-gray-700">{value ?? 1}</Text>
      ),
    },

    {
      title: (
        <HeaderCell
          title={t('forms.labels.price')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'price'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('price'),
      dataIndex: 'price',
      key: 'price',
      width: 150,
      render: (value: string) => {
        return (
          <Text className="font-medium text-gray-700">€ {convertToDecimalPlaces(value ?? 0)}</Text>
        );
      },
    },
    {
      title: <HeaderCell title={t('forms.labels.class')} />,
      dataIndex: 'payments',
      key: 'payments',
      width: 150,
      render: (_: string, row: TTrainingAppointment) => (
        <Text className="font-medium text-gray-700">
          {t('forms.labels.class')}{' '}
          {row.class?.name ?? t('forms.validation.notFound')}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (value: string) => getStatusBadge(value, t),
    },
  ];
};
