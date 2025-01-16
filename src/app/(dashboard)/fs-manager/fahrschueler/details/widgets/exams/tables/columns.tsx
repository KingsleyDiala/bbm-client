'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { formatDate } from '@/utils/format-date';
import cn from '@/utils/class-names';
import { TTrainingAppointment } from 'store/fs-manager/types';
import { formatTime } from '@/utils/format-time';

interface DateCellProps {
  date: Date;
  className?: string;
  dateFormat?: string;
  dateClassName?: string;
  timeFormat?: string;
  timeClassName?: string;
}

function DateCell({
  date,
  className,
  dateClassName,
  dateFormat = 'MMMM D, YYYY',
}: DateCellProps) {
  return (
    <div className={cn(className, 'grid gap-1')}>
      <time
        dateTime={formatDate(date, 'YYYY-MM-DD')}
        className={cn('font-medium text-gray-700', dateClassName)}
      >
        {formatDate(date, dateFormat)}
      </time>
    </div>
  );
}

// interface TimeCellProps {
//   date: Date;
//   className?: string;
//   dateFormat?: string;
//   dateClassName?: string;
//   timeFormat?: string;
//   timeClassName?: string;
// }

// Time cell

// function TimeCell({
//   date,
//   className,
//   timeClassName,
//   timeFormat = 'h:mm A',
// }: TimeCellProps) {
//   return (
//     <div className={cn(className, 'grid gap-1')}>
//       <time
//         dateTime={formatDate(date, 'HH:mm:ss')}
//         className={cn('text-[13px] text-gray-500', timeClassName)}
//       >
//         {formatDate(date, timeFormat)}
//       </time>
//     </div>
//   );
// }

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'ausstehend':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'bestanden':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'nicht bestanden':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
};

export const getColumns = ({ sortConfig, onHeaderCellClick }: Columns) => [
  {
    title: (
      <HeaderCell
        title="Datum"
        key="date"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('date'),
    dataIndex: 'date',
    key: 'date',
    width: 100,
    render: (value: Date) => <DateCell date={value} />,
  },
  {
    title: <HeaderCell title="Prüfung" />,
    dataIndex: 'type',
    key: 'type',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Start"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'start_time'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('start_time'),
    dataIndex: 'start_time',
    key: 'start_time',
    width: 70,
    render: (value: Date) => (
      <Text className="font-medium text-gray-700">
        {formatTime(value).timeString} Uhr
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Ende"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'end_time'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('end_time'),
    dataIndex: 'end_time',
    key: 'end_time',
    width: 70,
    render: (value: Date) => {
      return (
        <Text className="font-medium text-gray-700">
          {formatTime(value).timeString} Uhr
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Klasse" />,
    dataIndex: 'class',
    key: 'id',
    width: 60,
    render: (_: string, row: TTrainingAppointment) => (
      <Text className="font-medium text-gray-700">{row.class?.name}</Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'id',
    width: 70,
    render: (value: string) => getStatusBadge(value),
  },
];
