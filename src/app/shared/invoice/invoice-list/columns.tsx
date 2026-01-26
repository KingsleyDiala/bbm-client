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
import EyeIcon from '@/components/icons/eye';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import ActionPopover from '@/app/shared/delete-popover';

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
          <Text className="ms-2 font-medium text-blue-dark">{t(`statuses.${upperStatus}`)}</Text>
        </div>
      );
    case 'PAID':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{t('statuses.PAID')}</Text>
        </div>
      );
    case 'OVERDUE':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{t('statuses.OVERDUE')}</Text>
        </div>
      );
    case 'PARTIAL':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{t('statuses.PARTIAL')}</Text>
        </div>
      );
    case 'VOID':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{t('statuses.VOID')}</Text>
        </div>
      );
    case 'DRAFT':
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{t('statuses.DRAFT')}</Text>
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
  onDeleteItem: (id: string) => void;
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
    render: (_: any, row: any) => (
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
    title: <HeaderCell title={t('table.customer')} />,
    dataIndex: 'customer',
    key: 'customer',
    width: 250,
    hidden: 'customer',

    render: (_: string, row: StandaloneInvoiceWithRelations) => (
      <AvatarCard
        src=""
        name={row.customer?.name || '-'}
        description={row.invoice_number_formatted || `INV-${row.id.slice(0, 8)}`}
      />
    ),
  },
  {
    title: <HeaderCell title={t('table.email')} />,
    dataIndex: 'email',
    key: 'email',
    width: 250,
    render: (_: string, row: StandaloneInvoiceWithRelations) =>
      row.customer?.email?.toLowerCase() || '-',
  },
  {
    title: (
      <HeaderCell
        title={t('table.created')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'created_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 200,
    render: (value: string) => <DateCell hideTime date={new Date(value)} />,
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
    width: 200,
    render: (value: string) => <DateCell hideTime date={new Date(value)} />,
  },
  {
    title: (
      <HeaderCell
        title={t('amount')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'total_amount'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('total_amount'),
    dataIndex: 'total_amount',
    key: 'total_amount',
    width: 200,
    render: (value: number) => (
      <Text className="font-medium text-gray-700">
        {formatCurrency(value)}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => getStatusBadge(value, t),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    render: (_: string, row: any) => (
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
        <ActionPopover
          title={t('table.deleteInvoice')}
          description={t('table.confirmDelete', { id: row.id })}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
