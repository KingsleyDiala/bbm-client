'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import { IoCarSport } from 'react-icons/io5';
import cn from '@/utils/class-names';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import { Checkbox } from '@/components/ui/checkbox';
import AvatarCard from '@/components/ui/avatar-card';
import ActionPopover from '@/app/shared/delete-popover';

// Dynamically import heavy subcomponents for performance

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

function GetStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'neu':
      return (
        <Badge
          color="success"
          variant="outline"
          size="sm"
          className={cn(
            'ml-2 border border-green bg-opacity-50 px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider text-green-900 dark:bg-green dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
            ' bg-opacity-40 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900'
          )}
        >
          {status}
        </Badge>
      );
    default:
      return (
        <Badge
          color="danger"
          variant="flat"
          size="sm"
          className={cn(
            'ml-2 border border-red px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider dark:bg-red dark:bg-opacity-40 dark:text-gray-900 dark:text-opacity-90 dark:backdrop-blur',
            'bg-opacity-40 text-gray-0 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100 dark:text-gray-900',
            'bg-opacity-50'
          )}
        >
          {status}
        </Badge>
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
  onUpdate: (vehicle: TVehicle) => void;
};

// getColumns must be a plain function, not a hook!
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
    title: <HeaderCell title="Name" />,
    dataIndex: 'name',
    key: 'name',
    width: 330,

    render: (_: string, row: any) => (
      <AvatarCard
        src={<IoCarSport className="h-8 w-8" />}
        name={row.name}
        description={`ID: ${row.id}`}
        // Render badge if created within the last 48 hours
        badge={
          new Date(row.created_at) >
            new Date(Date.now() - 72 * 60 * 60 * 1000) && GetStatusBadge('Neu')
        }
      />
    ),
  },
  {
    title: <HeaderCell title="Kennzeichen" sortable={false} />,
    dataIndex: 'license_plate',
    key: 'license_plate',
    width: 150,
    render: (value: string) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Klasse" sortable={false} />,
    dataIndex: 'classes',
    key: 'classes',
    width: 150,
    render: (value: any[]) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value?.map((item: any) => item.name).join(', ')}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Fahrlehrer" />,
    dataIndex: 'driving_instructors',
    key: 'driving_instructors',
    width: 220,
    render: (value: any[]) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value?.map((item: any) => item.last_name).join(', ')}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Getriebe" sortable />,
    dataIndex: 'transmission',
    onHeaderCell: () => onHeaderCellClick('transmission'),
    key: 'transmission',
    width: 130,
    render: (value: string) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" sortable />,
    dataIndex: 'status',
    onHeaderCell: () => onHeaderCellClick('status'),
    key: 'status',
    width: 140,
    render: (value: string) => getStatusBadge(value),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    fixed: 'right',
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {row.status !== 'Archiviert' && (
          <Tooltip
            size="sm"
            content={() => 'Fahrzeug bearbeiten'}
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
          variant={row.status === 'Archiviert' ? 'restore' : 'archive'}
          title={
            row.status === 'Archiviert'
              ? `Fahrzeug wiederherstellen`
              : `Fahrzeug archivieren`
          }
          description={
            row.status === 'Archiviert'
              ? `Dieser Fahrzeug ${row.id} wird wiederhergestellt.`
              : `Dieser Fahrzeug ${row.id} wird archiviert.`
          }
          onClick={
            row.status === 'Archiviert'
              ? () => onRestoreItem(row.id)
              : () => onArchiveItem(row.id)
          }
        />
        <ActionPopover
          title={`Fahrzeug löschen`}
          description={`Dieser Fahrzeug ${row.id} wird gelöscht. Bitte Bitte mit Vorsicht vorgehen.`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
