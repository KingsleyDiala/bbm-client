'use client';

import Link from 'next/link';
import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { routes } from '@/config/routes';
import EyeIcon from '@/components/icons/eye';
import PencilIcon from '@/components/icons/pencil';
import TableAvatar from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import ActionPopover from '@/app/shared/delete-popover';
import {
  TrainingAppointmentStatus,
  TTrainingAppointment,
} from 'store/fs-manager/types';
import { getAppointmentStatusChip } from '@/app/(dashboard)/fs-manager/kalender/components/get-appointment-status-chip';
import Select from '@/components/ui/select-dropdown';
import { getSelectOptions } from '@/utils/format-select-options';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { truncateText } from '@/utils/trucate-text';
import { IoCopyOutline } from 'react-icons/io5';

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'ausstehend':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {status.toUpperCase()}
          </Text>
        </div>
      );
    case 'abgeschlossen':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {status.toUpperCase()}
          </Text>
        </div>
      );
    case 'abgesagt':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {status.toUpperCase()}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {status.toUpperCase()}
          </Text>
        </div>
      );
  }
}

type ColumnsProps = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  onViewDetails: (value: TTrainingAppointment) => void;
  onCopyID: (id: string) => void;
};

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  onViewDetails,
  onCopyID,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell
        title="Begin"
        sortable
        ascending={sortConfig?.direction === 'asc' && sortConfig?.key === 'end'}
      />
    ),
    onHeaderCell: () => onHeaderCellClick('start'),
    dataIndex: 'start',
    key: 'start',
    width: 200,
    render: (_: Date, row: TTrainingAppointment) => {
      return <DateCell date={new Date(row.start)} />;
    },
  },
  {
    title: (
      <HeaderCell
        title="Ende"
        sortable
        ascending={sortConfig?.direction === 'asc' && sortConfig?.key === 'end'}
      />
    ),
    onHeaderCell: () => onHeaderCellClick('end'),
    dataIndex: 'end',
    key: 'end',
    width: 200,
    render: (_: Date, row: TTrainingAppointment) => {
      return <DateCell date={new Date(row.end)} />;
    },
  },
  {
    title: (
      <HeaderCell
        sortable
        title="Terminart"
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'type'
        }
      />
    ),
    dataIndex: 'type',
    key: 'type',
    width: 150,
    onHeaderCell: () => onHeaderCellClick('type'),
    render: (value: string) => (
      <Text className="font-medium text-gray-700">
        {truncateText(value, { maxLength: 26, lang: 'de' })}
      </Text>
    ),
  },

  {
    title: (
      <HeaderCell
        sortable
        title="Stunden"
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'units'
        }
      />
    ),
    dataIndex: 'units',
    key: 'units',
    width: 140,
    onHeaderCell: () => onHeaderCellClick('units'),
    render: (value: string) => (
      <Text className="ml-5 font-medium text-gray-700">{value ?? 1}</Text>
    ),
  },

  {
    title: (
      <HeaderCell
        title="Preis"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'price'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('price'),
    dataIndex: 'price',
    key: 'price',
    width: 150,
    render: (value: string) => {
      return (
        <Text className="font-medium text-gray-700">
          € {convertToDecimalPlaces(value ?? 0)}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Fahrlehrer" />,
    dataIndex: 'instructor',
    key: 'instructor',
    width: 200,
    render: (_: string, row: TTrainingAppointment) => {
      return (
        <Text className="font-medium text-gray-700">{`${
          row.instructor?.first_name ?? 'Nicht erforderlich'
        } ${row.instructor?.last_name ?? ''}`}</Text>
      );
    },
  },
  {
    title: <HeaderCell title="Klasse" />,
    dataIndex: 'payments',
    key: 'payments',
    width: 170,
    render: (_: string, row: any) => {
      if (row.classes || row.class) {
        const options = getSelectOptions(
          row.classes || [row.class],
          'name',
          'id',
          'category'
        );
        return (
          <Select
            options={options}
            name="Ausb. Klassen"
            onChange={() => null}
            value={options[0]?.value}
            aria-label="Ausb. Klassen"
            className={`dark:opacity-80 ${
              row.archived_at && 'opacity-40'
            } w-[120px]`}
            placeholder={
              !options.length ? 'Noch nicht zugeordnet' : options[0].label
            }
            isReadOnly
          />
        );
      } else if (row.classNames) {
        return (
          <Text className="font-medium text-gray-700">
            Klasse {row.classNames}
          </Text>
        );
      } else {
        return (
          <Text className="font-medium text-gray-700">
            Klasse{' '}
            {typeof row.class === 'string'
              ? row.class
              : row.class?.name || 'unbekannt'}
          </Text>
        );
      }
    },
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string) =>
      getAppointmentStatusChip(value as TrainingAppointmentStatus),
  },
  {
    // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
    title: <HeaderCell title="Actions" className="opacity-0" />,
    dataIndex: 'action',
    key: 'action',
    width: 130,
    render: (_: string, row: TTrainingAppointment) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => 'Details ansehen'}
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={() => onViewDetails(row)}
            tag="span"
            size="sm"
            variant="outline"
            aria-label={'View details'}
            className="cursor-pointer hover:text-gray-700"
          >
            <EyeIcon className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
        {/* COPY APPOINTMENT ID */}
        <Tooltip
          size="sm"
          content={() => 'ID kopieren'}
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={() => onCopyID(row.id)}
            tag="span"
            size="sm"
            variant="outline"
            aria-label={'Copy ID'}
            className="cursor-pointer hover:text-gray-700"
          >
            <IoCopyOutline className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
      </div>
    ),
  },
];

export const getWidgetColumns = ({
  sortConfig,
  onDeleteItem,
  onHeaderCellClick,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell title="Order ID" className="ps-4 [&>div]:whitespace-nowrap" />
    ),
    dataIndex: 'id',
    key: 'id',
    width: 90,
    render: (value: string, row: any) => (
      <Link
        href={routes.eCommerce.editOrder(row.id)}
        className="ps-4 hover:text-gray-900 hover:underline"
      >
        #{value}
      </Link>
    ),
  },
  {
    title: <HeaderCell title="Customer" />,
    dataIndex: 'customer',
    key: 'customer',
    width: 100,
    hidden: 'customer',
    render: (_: any, row: any) => (
      <TableAvatar
        src={row.avatar}
        name={row.name}
        description={row.email.toLowerCase()}
      />
    ),
  },
  {
    title: <HeaderCell title="Items" />,
    dataIndex: 'items',
    key: 'items',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Price"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'price'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('price'),
    dataIndex: 'price',
    key: 'price',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">${value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Created"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'createdAt'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('createdAt'),
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 100,
    render: (createdAt: Date) => <DateCell date={createdAt} />,
  },
  {
    title: (
      <HeaderCell
        title="Modified"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'updatedAt'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('updatedAt'),
    dataIndex: 'updatedAt',
    key: 'updatedAt',
    width: 100,
    render: (value: Date) => <DateCell date={value} />,
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string) => getStatusBadge(value),
  },
  {
    // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
    title: <HeaderCell title="Actions" className="opacity-0" />,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => 'Edit Order'}
          placement="top"
          color="invert"
        >
          <Link href={routes.eCommerce.editOrder(row.id)}>
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              aria-label={'Edit Order'}
              className="hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <Tooltip
          size="sm"
          content={() => 'View Order'}
          placement="top"
          color="invert"
        >
          <Link href={routes.eCommerce.orderDetails(row.id)}>
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              aria-label={'View Order'}
              className="hover:text-gray-700"
            >
              <EyeIcon className="h-4 w-4" />
            </ActionIcon>
          </Link>
        </Tooltip>
        <ActionPopover
          title={`Delete the order`}
          description={`Are you sure you want to delete this #${row.id} order?`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
