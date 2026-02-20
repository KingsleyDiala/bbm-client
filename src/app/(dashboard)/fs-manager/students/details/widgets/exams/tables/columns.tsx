'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { TTrainingAppointment } from 'store/fs-manager/types';
import { format, parseISO } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Language } from '@/lib/i18n-constants';
import { TableTranslationFn } from '@/hooks/use-translation';

interface DateCellProps {
  date: Date;
  className?: string;
  dateFormat?: string;
  dateClassName?: string;
  timeFormat?: string;
  timeClassName?: string;
  locale?: Language;
}

function DateCell({
  date,
  className,
  dateClassName,
  dateFormat = 'd. MMMM yyyy',
  locale = 'de',
}: DateCellProps) {
  const localeObj = locale === 'de' ? de : enUS;
  return (
    <div className={cn(className, 'grid gap-1')}>
      <time
        dateTime={format(date, dateFormat, { locale: localeObj })}
        className={cn('font-medium text-gray-700', dateClassName)}
      >
        {format(date, dateFormat, { locale: localeObj })}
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

function getStatusBadge(status: string, t: TableTranslationFn) {
  switch (status.toLowerCase()) {
    case 'ausstehend':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('table.exams.statusPending')}
          </Text>
        </div>
      );
    case 'bestanden':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('table.exams.statusPassed')}
          </Text>
        </div>
      );
    case 'nicht bestanden':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('table.exams.statusFailed')}
          </Text>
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
  t: TableTranslationFn;
  locale?: Language;
};

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  t,
  locale = 'de',
}: Columns) => [
  {
    title: (
      <HeaderCell
        title={t('table.exams.date')}
        key="start"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'start'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('date'),
    dataIndex: 'start',
    key: 'start',
    width: 100,
    render: (value: Date) => <DateCell date={value} locale={locale} />,
  },
  {
    title: <HeaderCell title={t('table.exams.exam')} />,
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
        title={t('table.exams.start')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'start'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('start'),
    dataIndex: 'start',
    key: 'start',
    width: 70,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">
        {format(parseISO(value), 'HH:mm')} {locale === 'de' ? 'Uhr' : ''}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.exams.end')}
        sortable
        ascending={sortConfig?.direction === 'asc' && sortConfig?.key === 'end'}
      />
    ),
    onHeaderCell: () => onHeaderCellClick('end'),
    dataIndex: 'end',
    key: 'end',
    width: 70,
    render: (value: string) => {
      return (
        <Text className="font-medium text-gray-700">
          {format(parseISO(value), 'HH:mm')} {locale === 'de' ? 'Uhr' : ''}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.exams.class')} />,
    dataIndex: 'class',
    key: 'id',
    width: 60,
    render: (_: string, row: TTrainingAppointment) => (
      <Text className="font-medium text-gray-700">{row.class?.name}</Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.exams.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 70,
    render: (value: string) => getStatusBadge(value, t),
  },
];
