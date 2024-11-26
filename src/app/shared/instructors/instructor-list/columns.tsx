'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import EyeIcon from '@/components/icons/eye';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import ActionPopover from '@/app/shared/delete-popover';
import cn from '@/utils/class-names';
import { TInstructor } from 'store/fs-manager/types';
import React from 'react';

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'pending':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'aktiv':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{status}</Text>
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

function GetStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'neu':
      return (
        <Badge
          color="success"
          variant="flat"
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
  instructors: TInstructor[];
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
  instructors,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onRestoreItem,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Alle auswählen'}
          onChange={handleSelectAll}
          checked={checkedItems.length === instructors.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
    render: (_: any, row: any) => {
      return (
        <div className="inline-flex ps-2">
          <Checkbox
            className="cursor-pointer"
            checked={checkedItems.includes(row.id)}
            {...(onChecked && { onChange: () => onChecked(row.id) })}
          />
        </div>
      );
    },
  },
  {
    title: <HeaderCell title="ID" />,
    dataIndex: 'id',
    key: 'id',
    width: 120,
    render: (id: string) => `#${id}`,
  },
  {
    title: (
      <HeaderCell
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'first_name'
        }
        title="Fahrlehrer"
      />
    ),
    dataIndex: 'instructor',
    key: 'instructor',
    width: 350,
    hidden: 'instructor',
    onHeaderCell: () => onHeaderCellClick('first_name'),
    render: (_: string, row: TInstructor) => {
      return (
        <AvatarCard
          src={row.image?.url ?? ''}
          name={row.first_name + ' ' + row.last_name}
          description={`${row.email}`}
          // Render badge if created within the last 5 days
          badge={
            new Date(row.created_at) >
              new Date(Date.now() - 120 * 60 * 60 * 1000) &&
            GetStatusBadge('Neu')
          }
        />
      );
    },
  },
  {
    title: (
      <HeaderCell
        title="Erstellungsdatum"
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
    render: (value: Date) => <DateCell date={value} />,
  },
  {
    title: <HeaderCell title="Ausb. Klassen" />,
    dataIndex: 'training_classes',
    key: 'class',
    width: 200,
    render: (value: string[]) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        {value?.map((item) => item).join(', ')}
        {/* Klasse {value} */}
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
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <Tooltip
          size="sm"
          content={() => 'Bearbeiten'}
          placement="top"
          color="invert"
        >
          <Link href={routes.fsManager.fahrlehrer.update(row.id)}>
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
          content={() => 'Ansehen'}
          placement="top"
          color="invert"
        >
          <Link href={routes.fsManager.fahrlehrer.details(row.id)}>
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
          variant={row.status === 'Archiviert' ? 'restore' : 'archive'}
          title={
            row.status === 'Archiviert' ? `Wiederherstellen` : `Archivieren`
          }
          description={
            row.status === 'Archiviert'
              ? `Dieser Fahrlehrer ${row.id} wird wiederhergestellt.`
              : `Dieser Fahrlehrer ${row.id} wird archiviert.`
          }
          onClick={() =>
            row.status === 'Archiviert'
              ? onRestoreItem(row.id)
              : onArchiveItem(row.id)
          }
        />
        <ActionPopover
          title={`Löschen`}
          description={`Möchtest du den Fahrlehrer ${row.first_name} ${row.last_name} wirklich löschen?`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
