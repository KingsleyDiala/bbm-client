'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { TStudentExam, ExamType, ExamResult } from '@/types/student-exam';
import { format, parseISO, isPast } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Language } from '@/lib/i18n-constants';
import { TableTranslationFn } from '@/hooks/use-translation';
import { ActionIcon } from 'rizzui';
import { PiTrash } from 'react-icons/pi';
import PencilIcon from '@/components/icons/pencil';

interface DateCellProps {
  date: string;
  className?: string;
  dateFormat?: string;
  dateClassName?: string;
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
  const parsedDate = parseISO(date);
  return (
    <div className={cn(className, 'grid gap-1')}>
      <time
        dateTime={format(parsedDate, dateFormat, { locale: localeObj })}
        className={cn('font-medium text-gray-700', dateClassName)}
      >
        {format(parsedDate, dateFormat, { locale: localeObj })}
      </time>
      <time className="text-xs text-gray-500">
        {format(parsedDate, 'HH:mm', { locale: localeObj })}{' '}
        {locale === 'de' ? 'Uhr' : ''}
      </time>
    </div>
  );
}

function getExamTypeBadge(examType: ExamType, locale: Language) {
  const isTheory = examType === ExamType.THEORY;
  const label = isTheory
    ? locale === 'de'
      ? 'Theorie'
      : 'Theory'
    : locale === 'de'
    ? 'Praxis'
    : 'Practical';
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-base">{isTheory ? '📝' : '🚗'}</span>
      <Text className="font-medium text-gray-700">{label}</Text>
    </div>
  );
}

function getResultStatusBadge(
  result: ExamResult | null,
  scheduledDate: string,
  locale: Language
) {
  const labels = {
    scheduled: locale === 'de' ? 'Geplant' : 'Scheduled',
    awaiting: locale === 'de' ? 'Wartet auf Ergebnis' : 'Awaiting Result',
    passed: locale === 'de' ? 'Bestanden' : 'Passed',
    failed: locale === 'de' ? 'Nicht bestanden' : 'Failed',
    cancelled: locale === 'de' ? 'Abgesagt' : 'Cancelled',
    noShow: locale === 'de' ? 'Nicht erschienen' : 'No Show',
  };

  // Pending - exam not yet taken
  if (result === null) {
    const isScheduled = !isPast(parseISO(scheduledDate));
    if (isScheduled) {
      return (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-dark">
            {labels.scheduled}
          </Text>
        </div>
      );
    }
    return (
      <div className="flex items-center">
        <Badge color="warning" renderAsDot />
        <Text className="ms-2 font-medium text-orange-dark">
          {labels.awaiting}
        </Text>
      </div>
    );
  }

  switch (result) {
    case ExamResult.PASSED:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {labels.passed}
          </Text>
        </div>
      );
    case ExamResult.FAILED:
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {labels.failed}
          </Text>
        </div>
      );
    case ExamResult.CANCELLED:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {labels.cancelled}
          </Text>
        </div>
      );
    case ExamResult.NO_SHOW:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {labels.noShow}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">—</Text>
        </div>
      );
  }
}

function getAttemptBadge(attemptNumber: number, locale: Language) {
  if (attemptNumber <= 1) return null;

  const colorClass =
    attemptNumber === 2
      ? 'bg-yellow-100 text-yellow-700'
      : 'bg-red-100 text-red-700';

  const label =
    locale === 'de' ? `${attemptNumber}. Versuch` : `Attempt ${attemptNumber}`;

  return (
    <span
      className={cn(
        'ml-2 rounded-full px-2 py-0.5 text-xs font-medium',
        colorClass
      )}
    >
      {label}
    </span>
  );
}

type ColumnsProps = {
  sortConfig?: any;
  onDeleteItem?: (id: string) => void;
  onEditItem?: (exam: TStudentExam) => void;
  onViewItem?: (exam: TStudentExam) => void;
  onHeaderCellClick: (value: string) => void;
  t: TableTranslationFn;
  locale?: Language;
  // RBAC permission flags
  canEditItem?: boolean;
  canDeleteItem?: boolean;
};

export const getStudentExamColumns = ({
  sortConfig,
  onHeaderCellClick,
  onDeleteItem,
  onEditItem,
  t,
  locale = 'de',
  canEditItem = true,
  canDeleteItem = true,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell
        title={t('table.exams.date')}
        key="scheduled_date"
        sortable
        ascending={
          sortConfig?.direction === 'asc' &&
          sortConfig?.key === 'scheduled_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('scheduled_date'),
    dataIndex: 'scheduled_date',
    key: 'scheduled_date',
    width: 140,
    render: (value: string, row: TStudentExam) => (
      <DateCell date={row.actual_date || value} locale={locale} />
    ),
  },
  {
    title: <HeaderCell title={t('table.exams.exam')} />,
    dataIndex: 'exam_type',
    key: 'exam_type',
    width: 120,
    render: (value: ExamType) => getExamTypeBadge(value, locale),
  },
  {
    title: <HeaderCell title={t('table.exams.class')} />,
    dataIndex: 'class',
    key: 'class',
    width: 100,
    render: (_: any, row: TStudentExam) => (
      <div className="flex items-center">
        <Text className="font-medium text-gray-700">
          {row.class?.name || '—'}
        </Text>
        {getAttemptBadge(row.attempt_number, locale)}
      </div>
    ),
  },
  {
    title: <HeaderCell title={locale === 'de' ? 'Prüfungsort' : 'Location'} />,
    dataIndex: 'exam_location',
    key: 'exam_location',
    width: 150,
    render: (_: any, row: TStudentExam) => {
      const location =
        row.test_planner?.test_center?.name || row.exam_location || '—';
      return <Text className="font-medium text-gray-700">{location}</Text>;
    },
  },
  {
    title: <HeaderCell title={t('table.exams.status')} />,
    dataIndex: 'result',
    key: 'result',
    width: 140,
    render: (value: ExamResult | null, row: TStudentExam) =>
      getResultStatusBadge(value, row.scheduled_date, locale),
  },
  // Only show actions column if user has at least one permission
  ...(canEditItem || canDeleteItem
    ? [
        {
          title: (
            <HeaderCell title={locale === 'de' ? 'Aktionen' : 'Actions'} />
          ),
          dataIndex: 'id',
          key: 'actions',
          width: 100,
          render: (_: string, row: TStudentExam) => (
            <div className="flex items-center gap-2">
              {/* Edit action - requires MANAGE_EXAM_RESULTS permission */}
              {canEditItem && onEditItem && (
                <ActionIcon
                  size="sm"
                  variant="outline"
                  onClick={() => onEditItem(row)}
                  title={locale === 'de' ? 'Bearbeiten' : 'Edit'}
                >
                  <PencilIcon className="h-4 w-4" />
                </ActionIcon>
              )}
              {/* Delete action - requires SCHEDULE_EXAMS permission */}
              {canDeleteItem && onDeleteItem && (
                <ActionIcon
                  size="sm"
                  variant="outline"
                  color="danger"
                  onClick={() => onDeleteItem(row.id)}
                  title={locale === 'de' ? 'Löschen' : 'Delete'}
                >
                  <PiTrash className="h-4 w-4" />
                </ActionIcon>
              )}
            </div>
          ),
        },
      ]
    : []),
];
