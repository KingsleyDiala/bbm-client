'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import ActionPopover from '@/app/shared/delete-popover';
import { PiExamFill } from 'react-icons/pi';
import { IoCarSport } from 'react-icons/io5';

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'inaktiv':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
    case 'aktiv':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'beschädigt':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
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
    title: <HeaderCell title="Prüfungsort" />,
    dataIndex: 'test_center',
    key: 'test_center',
    width: 320,
    render: (_: any, row: any) => (
      <AvatarCard
        src={
          row?.type === 'Theorie' ? (
            <PiExamFill className="h-8 w-8" />
          ) : (
            <IoCarSport className="h-8 w-8" />
          )
        }
        name={row?.test_center?.name}
        description={`${row?.test_center?.address} ${row?.test_center?.postcode} ${row?.test_center?.city}`}
      />
    ),
  },
  {
    title: <HeaderCell title="Datum" sortable />,
    onHeaderCell: () => onHeaderCellClick('date'),
    dataIndex: 'date',
    key: 'date',
    width: 120,
    hidden: 'date',

    render: (_: string, row: any) => (
      <AvatarCard
        src={<></>}
        name={new Date(row.date).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
        description={new Date(row.date).toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
        })}
      />
    ),
  },
  {
    title: <HeaderCell title="Prüfungsart" />,
    dataIndex: 'type',
    key: 'type',
    width: 170,
    render: (value: string) => (
      <Text className="font-medium text-gray-1000 dark:text-gray-600">
        {`${value} Prüfung`}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Plätze" />,
    dataIndex: 'seats_available',
    key: 'seats_available',
    width: 100,
    render: (value: number) => (
      <Text className="font-medium text-gray-1000 dark:text-gray-600">
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Gebucht" />,
    dataIndex: 'seats_booked',
    key: 'seats_booked',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-1000 dark:text-gray-600">
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" sortable />,
    dataIndex: 'status',
    onHeaderCell: () => onHeaderCellClick('status'),
    key: 'status',
    width: 100,
    render: (value: string) => getStatusBadge(value),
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
            content={() => 'Prüfung bearbeiten'}
            placement="top"
            color="invert"
          >
            <Link href={routes.fsManager.pruefungsplaner.update(row.id)}>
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
        <ActionPopover
          variant={row.status === 'Archiviert' ? 'restore' : 'archive'}
          title={
            row.status === 'Archiviert'
              ? `Prüfung wiederherstellen`
              : `Prüfung archivieren`
          }
          description={
            row.status === 'Archiviert'
              ? `Dieser Prüfung ${row.id} wird wiederhergestellt.`
              : `Dieser Prüfung ${row.id} wird archiviert.`
          }
          onClick={
            row.status === 'Archiviert'
              ? () => onRestoreItem(row.id)
              : () => onArchiveItem(row.id)
          }
        />
        <ActionPopover
          title={`Prüfung löschen`}
          description={`Dieser Prüfung ${row.id} wird gelöscht. Bitte Bitte mit Vorsicht vorgehen.`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
