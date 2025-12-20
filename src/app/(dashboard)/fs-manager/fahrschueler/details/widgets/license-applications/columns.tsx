'use client';

import { HeaderCell } from '@/components/ui/table';
import { Text } from '@/components/ui/text';
import cn from '@/utils/class-names';
import {
  TLicenseApplication,
  ApplicationStatus,
  getDaysUntilExpiry,
} from '@/types/license-application';
import { format, parseISO } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Language } from '@/lib/i18n-constants';
import { ActionIcon, Tooltip } from 'rizzui';
import { PiPencilSimple, PiTrash } from 'react-icons/pi';
import ApplicationStatusBadge from '@/components/license-applications/application-status-badge';

interface DateCellProps {
  date: string | null;
  className?: string;
  dateFormat?: string;
  dateClassName?: string;
  locale?: Language;
  showExpiryWarning?: boolean;
}

function DateCell({
  date,
  className,
  dateClassName,
  dateFormat = 'd. MMMM yyyy',
  locale = 'de',
  showExpiryWarning = false,
}: DateCellProps) {
  if (!date) {
    return <span className="text-gray-400">—</span>;
  }

  const localeObj = locale === 'de' ? de : enUS;
  const parsedDate = parseISO(date);
  const daysUntilExpiry = showExpiryWarning ? getDaysUntilExpiry(date) : null;

  const getExpiryClass = () => {
    if (!daysUntilExpiry) return '';
    if (daysUntilExpiry <= 0) return 'text-red-600 font-semibold';
    if (daysUntilExpiry <= 7) return 'text-orange-600 font-semibold';
    if (daysUntilExpiry <= 30) return 'text-amber-600';
    return '';
  };

  return (
    <div className={cn(className, 'grid gap-0.5')}>
      <time
        dateTime={format(parsedDate, 'yyyy-MM-dd')}
        className={cn(
          'font-medium text-gray-700',
          dateClassName,
          getExpiryClass()
        )}
      >
        {format(parsedDate, dateFormat, { locale: localeObj })}
      </time>
      {showExpiryWarning && daysUntilExpiry !== null && (
        <span className={cn('text-xs', getExpiryClass())}>
          {daysUntilExpiry <= 0
            ? locale === 'de'
              ? 'Abgelaufen'
              : 'Expired'
            : daysUntilExpiry === 1
            ? locale === 'de'
              ? 'Läuft morgen ab'
              : 'Expires tomorrow'
            : locale === 'de'
            ? `Noch ${daysUntilExpiry} Tage`
            : `${daysUntilExpiry} days left`}
        </span>
      )}
    </div>
  );
}

interface ColumnProps {
  data?: TLicenseApplication[];
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onEditItem: (application: TLicenseApplication) => void;
  onHeaderCellClick: (value: string) => void;
  t: (key: string, params?: any) => string;
  locale?: Language;
}

export function getLicenseApplicationColumns({
  sortConfig,
  onHeaderCellClick,
  onDeleteItem,
  onEditItem,
  t,
  locale = 'de',
}: ColumnProps) {
  return [
    {
      title: (
        <HeaderCell
          title={t('table.class')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'class.name'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('class.name'),
      dataIndex: 'class',
      key: 'class',
      width: 150,
      render: (_: any, row: TLicenseApplication) => (
        <Text className="font-medium text-gray-700">
          {row.class?.name || '—'}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.status')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('status'),
      dataIndex: 'status',
      key: 'status',
      width: 180,
      render: (_: any, row: TLicenseApplication) => (
        <ApplicationStatusBadge status={row.status} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.submissionDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'submission_date'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('submission_date'),
      dataIndex: 'submission_date',
      key: 'submission_date',
      width: 160,
      render: (_: any, row: TLicenseApplication) => (
        <DateCell date={row.submission_date} locale={locale} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.expiryDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'expiry_date'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('expiry_date'),
      dataIndex: 'expiry_date',
      key: 'expiry_date',
      width: 160,
      render: (_: any, row: TLicenseApplication) => (
        <DateCell
          date={row.expiry_date}
          locale={locale}
          showExpiryWarning={row.status === ApplicationStatus.APPROVED}
        />
      ),
    },
    {
      title: <HeaderCell title={t('table.actions')} />,
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (_: string, row: TLicenseApplication) => (
        <div className="flex items-center justify-end gap-2">
          <Tooltip
            content={() => t('actions.edit')}
            placement="top"
            className="text-xs"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              onClick={() => onEditItem(row)}
            >
              <PiPencilSimple className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
          <Tooltip
            content={() => t('actions.delete')}
            placement="top"
            className="text-xs"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              color="danger"
              onClick={() => onDeleteItem(row.id)}
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];
}
