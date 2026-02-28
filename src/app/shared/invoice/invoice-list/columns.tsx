'use client';

import Link from 'next/link';
import { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import AvatarCard from '@/components/ui/avatar-card';
import EyeIcon from '@/components/icons/eye';
import PencilIcon from '@/components/icons/pencil';
import TrashIcon from '@/components/icons/trash';
import DateCell from '@/components/ui/date-cell';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
};

function getStatusBadge(status: string, t: (key: string) => string) {
  const upperStatus = status.toUpperCase();
  switch (upperStatus) {
    case 'SENT':
    case 'VIEWED':
      return (
        <div className="flex items-center">
          <Badge color="info" renderAsDot />
          <Text className="ms-2 font-medium text-blue-dark">
            {t(`statuses.${upperStatus}`)}
          </Text>
        </div>
      );
    case 'PAID':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {t('statuses.PAID')}
          </Text>
        </div>
      );
    case 'OVERDUE':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {t('statuses.OVERDUE')}
          </Text>
        </div>
      );
    case 'PARTIAL':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {t('statuses.PARTIAL')}
          </Text>
        </div>
      );
    case 'VOID':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {t('statuses.VOID')}
          </Text>
        </div>
      );
    case 'DRAFT':
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {t('statuses.DRAFT')}
          </Text>
        </div>
      );
  }
}

interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

type Columns = {
  data: StandaloneInvoiceWithRelations[];
  sortConfig?: SortConfig;
  handleSelectAll: () => void;
  checkedItems: string[];
  onDeleteItem?: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  t,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t('table.selectAll')}
          onChange={() => handleSelectAll()}
          checked={checkedItems.length === data.length}
          value={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
    render: (_: unknown, row: StandaloneInvoiceWithRelations) => (
      <div className="inline-flex ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.invoiceNumber')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' &&
          sortConfig?.key === 'invoice_number_formatted'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('invoice_number_formatted'),
    dataIndex: 'invoice_number_formatted',
    key: 'invoice_number_formatted',
    width: 150,
    render: (_: string, row: StandaloneInvoiceWithRelations) => (
      <Link
        href={routes.invoice.details(row.id)}
        className="font-medium text-primary hover:underline"
      >
        {row.invoice_number_formatted || `INV-${row.id.slice(0, 8)}`}
      </Link>
    ),
  },
  {
    title: <HeaderCell title={t('table.customer')} />,
    dataIndex: 'customer',
    key: 'customer',
    width: 250,
    render: (_: string, row: StandaloneInvoiceWithRelations) => {
      const customerName = row.customer?.name || '-';
      const customerEmail = row.customer?.email || '';

      return (
        <AvatarCard src="" name={customerName} description={customerEmail} />
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t('table.issueDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'issue_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('issue_date'),
    dataIndex: 'issue_date',
    key: 'issue_date',
    width: 120,
    render: (value: string) =>
      value ? <DateCell hideTime date={new Date(value)} /> : '-',
  },
  {
    title: (
      <HeaderCell
        title={t('dueDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'due_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('due_date'),
    dataIndex: 'due_date',
    key: 'due_date',
    width: 120,
    render: (value: string, row: StandaloneInvoiceWithRelations) => {
      const isOverdue = row.status === 'OVERDUE';
      return (
        <div className={isOverdue ? 'font-medium text-red-600' : ''}>
          <DateCell hideTime date={new Date(value)} />
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t('table.total')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'total_amount'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('total_amount'),
    dataIndex: 'total_amount',
    key: 'total_amount',
    width: 120,
    render: (value: number) => (
      <Text className="font-medium text-gray-700">{formatCurrency(value)}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.balanceDue')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'balance_due'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('balance_due'),
    dataIndex: 'balance_due',
    key: 'balance_due',
    width: 120,
    render: (value: number, row: StandaloneInvoiceWithRelations) => {
      const isPaid = row.status === 'PAID';
      const isOverdue = row.status === 'OVERDUE';
      const hasBalance = value > 0;

      return (
        <Text
          className={`font-medium ${
            isPaid
              ? 'text-green-600'
              : isOverdue && hasBalance
              ? 'text-red-600'
              : 'text-gray-700'
          }`}
        >
          {formatCurrency(value)}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string) => getStatusBadge(value, t),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: StandaloneInvoiceWithRelations) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <Tooltip
          size="sm"
          content={() => t('table.editInvoice')}
          placement="top"
          color="invert"
        >
          <Link href={routes.invoice.edit(row.id)}>
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="hover:!border-gray-900 hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <Tooltip
          size="sm"
          content={() => t('table.viewInvoice')}
          placement="top"
          color="invert"
        >
          <Link href={routes.invoice.details(row.id)}>
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="hover:!border-gray-900 hover:text-gray-700"
            >
              <EyeIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        {onDeleteItem && (
          <Tooltip
            size="sm"
            content={() => t('table.deleteInvoice')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              size="sm"
              variant="outline"
              className="hover:!border-danger hover:text-danger"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteItem(row.id);
              }}
            >
              <TrashIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
      </div>
    ),
  },
];
