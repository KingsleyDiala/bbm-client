'use client';

import Link from 'next/link';
import { type Invoice } from '@/data/invoice-data';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DeletePopover from '@/app/shared/delete-popover';
import { GiPayMoney } from 'react-icons/gi';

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
          <Text className="ms-2 font-medium text-gray 600">{status}</Text>
        </div>
      );
  }
}

function getBalanceBadge(value: string) {
  // Round the amount to 2 decimal places
  const amount: any = parseFloat(value).toFixed(2);
  
  switch (amount > 0 ? 'plus' : amount < 0 ? 'overdue' : 'paid') {
    case 'plus':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-green-dark">€ {amount}</Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-red-dark">€ {amount}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-gray-700">€ {amount}</Text>
        </div>
      );
  }
};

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
};

export const  getColumns = ({
  data,
  checkedItems,
  onDeleteItem,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onHeaderCellClick,
  onRestoreItem,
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
    width: 30,
    render: (_: any, row: any) => (
      <div className="inline-flex ps-2">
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
    hidden: 'name',

    render: (_: string, row: Invoice) => (
      <AvatarCard
        src={<GiPayMoney className="h-8 w-8" />}
        name={row.name}
        description={`ID: ${row.id}`}
      />
    ),
  },
  {
    title: <HeaderCell title="Email" sortable={false} />,
    dataIndex: 'email',
    key: 'email',
    width: 250,
    render: (value: string) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Telefon" sortable={false} />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: string) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        +{value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => getStatusBadge(value),
  },
  {
    title: <HeaderCell title="Saldo" sortable />,
    dataIndex: 'balance',
    onHeaderCell: () => onHeaderCellClick('balance'),
    key: 'balance',
    width: 120,
    render: (value: string) => getBalanceBadge(value),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {row.status !== 'Archiviert' && (
          <Tooltip
            size="sm"
            content={() => 'Kostenträger bearbeiten'}
            placement="top"
            color="invert"
          >
            <Link href={routes.fsManager.kostentraeger.update(row.id)}>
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
        )}
        <DeletePopover
          variant="info"
          title={`Info`}
          description={`${row.info || 'Keine Info.'}.`}
          onClick={() => null}
        />
        <DeletePopover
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
        <DeletePopover
          title={`Kostenträger löschen`}
          description={`Dieser Kostenträger ${row.id} wird gelöscht. Bitte Bitte mit Vorsicht vorgehen.`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
