'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import ActionPopover from '@/app/shared/delete-popover';
import { FcMoneyTransfer } from 'react-icons/fc';
import cn from '@/utils/class-names';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'aktiv':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="text-gray 600 ms-2 font-medium">{status}</Text>
        </div>
      );
  }
}

function getBalanceBadge(value: string, withoutColor?: boolean) {
  // Round the amount to 2 decimal places
  const amount: any = parseFloat(value).toFixed(2);

  switch (amount > 0 ? 'plus' : amount < 0 ? 'overdue' : 'paid') {
    case 'plus':
      return (
        <div className="flex items-center">
          <Text
            className={cn(
              'ms-2 font-medium',
              !withoutColor && 'text-green-dark'
            )}
          >
            € {amount}
          </Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Text
            className={cn('ms-2 font-medium', !withoutColor && 'text-red-dark')}
          >
            € {amount}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Text className={cn('ms-2 font-medium text-gray-700')}>
            € {amount}
          </Text>
        </div>
      );
  }
}

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (id: string) => void;
  onArchiveItem: (id: string) => void;
  onRestoreItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onUpdate: (benefactor: TBenefactor) => void;
};

export const getColumns = ({
  data,
  checkedItems,
  onDeleteItem,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onHeaderCellClick,
  onRestoreItem,
  ...props
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Alle wählen'}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    fixed: 'left',
    render: (_: any, row: TBenefactor) => (
      <div
        className={cn('inline-flex ps-2', { 'opacity-40': !!row.archived_at })}
      >
        <Checkbox
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Bezeichnung" />,
    dataIndex: 'name',
    key: 'name',
    width: 350,

    render: (_: string, row: TBenefactor) => (
      <AvatarCard
        src={<FcMoneyTransfer className="h-8 w-8" />}
        name={row.name}
        description={`${row.email}`}
        className={cn({ 'opacity-40': !!row.archived_at })}
      />
    ),
  },
  {
    title: <HeaderCell title="E-Mail" sortable={false} />,
    dataIndex: 'email',
    key: 'email',
    width: 300,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700 dark:text-gray-600', {
          'opacity-40': !!row.archived_at,
        })}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Telefon" sortable={false} />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700 dark:text-gray-600', {
          'opacity-40': !!row.archived_at,
        })}
      >
        +{value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string) => getStatusBadge(value),
  },
  {
    title: <HeaderCell title="Zu zahlen" sortable />,
    dataIndex: 'to_pay',
    onHeaderCell: () => onHeaderCellClick('to_pay'),
    key: 'to_pay',
    width: 120,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(value, true)}
      </div>
    ),
  },
  {
    title: <HeaderCell title="Gezahlt" sortable />,
    dataIndex: 'to_pay',
    onHeaderCell: () => onHeaderCellClick('to_pay'),
    key: 'to_pay',
    width: 120,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(value, true)}
      </div>
    ),
  },
  {
    title: <HeaderCell title="Saldo" sortable />,
    dataIndex: 'balance',
    onHeaderCell: () => onHeaderCellClick('balance'),
    key: 'balance',
    width: 100,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(value)}
      </div>
    ),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 170,
    fixed: 'right',
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {row.status !== 'Archiviert' && (
          <Tooltip
            size="sm"
            content={() => 'Kostenträger bearbeiten'}
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => props.onUpdate(row)}
              tag="span"
              size="sm"
              variant="outline"
              className="hover:!border-gray-900 hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
        <ActionPopover
          variant="info"
          title={`Info`}
          description={`${row.info || 'Keine Info.'}.`}
          onClick={() => null}
        />
        <ActionPopover
          variant={row.status === 'Archiviert' ? 'restore' : 'archive'}
          title={
            row.status === 'Archiviert'
              ? `Kostenträger wiederherstellen`
              : `Kostenträger archivieren`
          }
          description={
            row.status === 'Archiviert'
              ? `Dieser Kostenträger ${row.id} wird wiederhergestellt.`
              : `Dieser Kostenträger ${row.id} wird archiviert.`
          }
          onClick={
            row.status === 'Archiviert'
              ? () => onRestoreItem(row.id)
              : () => onArchiveItem(row.id)
          }
        />
        <ActionPopover
          title={`Kostenträger löschen`}
          description={`Dieser Kostenträger ${row.id} wird gelöscht. Bitte Bitte mit Vorsicht vorgehen.`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
