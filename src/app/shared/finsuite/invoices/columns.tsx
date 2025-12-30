'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DateCell from '@/components/ui/date-cell';
import EyeIcon from '@/components/icons/eye';
import { PiDownload } from 'react-icons/pi';
import {
  InvoiceStatus,
  TrainingInvoiceWithRelations,
  getInvoiceStatusDisplay,
} from '@/data/api/helper/fahrschule/invoice-data';
import InvoiceLifecycleActions from '@/components/invoice/invoice-lifecycle-actions';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';

// ============================================================================
// STATUS BADGE
// ============================================================================

function getStatusBadge(status: InvoiceStatus, t: (key: string) => string) {
  const statusDisplay = getInvoiceStatusDisplay(status);

  const colorMap: Record<string, { badge: string; text: string }> = {
    gray: { badge: 'bg-gray-400', text: 'text-gray-600' },
    blue: { badge: 'bg-blue-500', text: 'text-blue-700' },
    yellow: { badge: 'bg-yellow-500', text: 'text-yellow-700' },
    green: { badge: 'bg-green-500', text: 'text-green-700' },
    red: { badge: 'bg-red-500', text: 'text-red-700' },
    orange: { badge: 'bg-orange-500', text: 'text-orange-700' },
    purple: { badge: 'bg-purple-500', text: 'text-purple-700' },
  };

  const colors = colorMap[statusDisplay.color] || colorMap.gray;

  return (
    <div className="flex items-center">
      <Badge className={colors.badge} renderAsDot />
      <Text className={`ms-2 font-medium ${colors.text}`}>
        {t(`status.${status}`)}
      </Text>
    </div>
  );
}

// ============================================================================
// COLUMN TYPES
// ============================================================================

type ColumnsProps = {
  sortConfig?: { key: string; direction: string };
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onViewInvoice: (invoice: TrainingInvoiceWithRelations) => void;
  onDownloadPdf: (invoiceId: string, invoiceNumber: string) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
};

// ============================================================================
// GET COLUMNS
// ============================================================================

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  onViewInvoice,
  onDownloadPdf,
  t,
  tCommon,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell
        title={t('table.columns.invoiceNumber')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' &&
          sortConfig?.key === 'invoice_number'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('invoice_number'),
    dataIndex: 'invoice_number',
    key: 'invoice_number',
    width: 150,
    render: (_: number, row: TrainingInvoiceWithRelations) => (
      <Text className="font-medium text-gray-900">
        {row.invoice_number_formatted || `#${row.invoice_number}`}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.columns.customer')} />,
    dataIndex: 'customer',
    key: 'customer',
    width: 250,
    render: (_: any, row: TrainingInvoiceWithRelations) => {
      const displayName = row.student
        ? `${row.student.first_name} ${row.student.last_name}`
        : row.benefactor
        ? `${row.benefactor.first_name} ${row.benefactor.last_name}`
        : tCommon('unknown');

      const email = row.student?.email || row.benefactor?.email;
      const customerType = row.student
        ? t('table.customerType.student')
        : row.benefactor
        ? t('table.customerType.benefactor')
        : '';

      return (
        <div className="flex flex-col">
          <Text className="font-medium text-gray-900">{displayName}</Text>
          {email && <Text className="text-xs text-gray-500">{email}</Text>}
          {customerType && (
            <Text className="text-xs text-gray-400">{customerType}</Text>
          )}
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.issueDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'issue_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('issue_date'),
    dataIndex: 'issue_date',
    key: 'issue_date',
    width: 150,
    render: (value: string) => <DateCell date={new Date(value)} />,
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.dueDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'due_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('due_date'),
    dataIndex: 'due_date',
    key: 'due_date',
    width: 150,
    render: (value: string, row: TrainingInvoiceWithRelations) => {
      const isOverdue =
        row.status === InvoiceStatus.OVERDUE ||
        (row.status === InvoiceStatus.SENT && new Date(value) < new Date());

      return (
        <div className="flex items-center gap-1">
          <DateCell date={new Date(value)} />
          {isOverdue && (
            <Badge color="danger" className="ml-1 text-xs">
              {t('table.overdue')}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.amount')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'total_amount'
        }
        className="justify-end"
      />
    ),
    onHeaderCell: () => onHeaderCellClick('total_amount'),
    dataIndex: 'total_amount',
    key: 'total_amount',
    width: 130,
    render: (value: number) => (
      <Text className="text-right font-semibold text-gray-900">
        {convertToDecimalPlaces(value)} €
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 160,
    render: (value: InvoiceStatus) => getStatusBadge(value, t),
  },
  {
    title: (
      <HeaderCell title={t('table.columns.actions')} className="opacity-0" />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 150,
    render: (_: string, row: TrainingInvoiceWithRelations) => (
      <div className="flex items-center justify-end gap-2 pe-4">
        {/* View Invoice Button */}
        <Tooltip
          size="sm"
          content={() => t('actions.view')}
          placement="top"
          color="invert"
        >
          <ActionIcon
            size="sm"
            variant="outline"
            className="hover:text-gray-700"
            onClick={() => onViewInvoice(row)}
          >
            <EyeIcon className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>

        {/* Download PDF Button - only for non-draft invoices */}
        {row.status !== InvoiceStatus.DRAFT && (
          <Tooltip
            size="sm"
            content={() => t('actions.downloadPdf')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              className="hover:text-gray-700"
              onClick={() =>
                onDownloadPdf(
                  row.id,
                  row.invoice_number_formatted || `${row.invoice_number}`
                )
              }
            >
              <PiDownload className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}

        {/* Lifecycle Actions Dropdown */}
        <InvoiceLifecycleActions
          invoiceId={row.id}
          invoiceNumber={
            row.invoice_number_formatted || `#${row.invoice_number}`
          }
          status={row.status}
          studentId={row.student_id ?? undefined}
          totalAmount={row.total_amount}
          variant="dropdown"
        />
      </div>
    ),
  },
];
