'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { TStudent } from 'store/fs-manager/types';
import AvatarCard from '@/components/ui/avatar-card';
import GetStatusBadge from '@/components/get-status-badge';
import DateCell from '@/components/ui/date-cell';
import { ActionIcon, Tooltip } from 'rizzui';
import Link from 'next/link';
import { IoEyeOutline } from 'react-icons/io5';
import { routes } from '@/config/routes';

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'ausstehend':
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
    case 'cancelled':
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

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
};

export const getColumns = (props: Columns) => [
  {
    title: <HeaderCell title="Schüler ID" />,
    dataIndex: 'id',
    key: 'id',
    width: 120,
    render: (id: string) => `#${id}`,
    hidden: true,
  },
  {
    title: (
      <HeaderCell
        sortable
        ascending={
          props.sortConfig?.direction === 'asc' &&
          props.sortConfig?.key === 'first_name'
        }
        title="Schüler"
      />
    ),
    dataIndex: 'student',
    key: 'student',
    width: 270,
    onHeaderCell: () => props.onHeaderCellClick('first_name'),
    render: (_: string, row: TStudent) => (
      <AvatarCard
        src={row.image?.url ?? ''}
        name={row.first_name + ' ' + row.last_name}
        description={`${row.email}`}
        // Render badge if created within the last 5 days
        badge={
          new Date(row.created_at) >
            new Date(Date.now() - 120 * 60 * 60 * 1000) && GetStatusBadge('Neu')
        }
      />
    ),
  },
  {
    title: <HeaderCell title="Geschlecht" />,
    dataIndex: 'gender',
    key: 'gender',
    width: 100,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value}
        </Text>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title="Geburtsdatum"
        sortable
        ascending={
          props.sortConfig?.direction === 'asc' &&
          props.sortConfig?.key === 'birthday'
        }
      />
    ),
    onHeaderCell: () => props.onHeaderCellClick('birthday'),
    dataIndex: 'birthday',
    key: 'birthday',
    width: 150,
    render: (value: Date) => <DateCell hideTime date={value} />,
  },
  {
    title: <HeaderCell title="Sprache" />,
    dataIndex: 'language',
    key: 'language',
    width: 100,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Telefon" />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-800 dark:text-gray-800">
          +{value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'id',
    width: 80,
    render: (value: string) => getStatusBadge(value),
  },
  {
    // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
    title: <HeaderCell title="Actions" className="opacity-0" />,
    dataIndex: 'action',
    key: 'action',
    width: 50,
    render: (_: string, row: TStudent) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => 'Ansehen'}
          placement="top"
          color="invert"
          className="z-50"
        >
          <Link href={routes.fsManager.fahrschueler.details(row.id)}>
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="hover:text-gray-700"
            >
              <IoEyeOutline className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
      </div>
    ),
  },
];
