'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
// import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import EyeIcon from '@/components/icons/eye';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import DeletePopover from '@/app/shared/delete-popover';

// function getStatusBadge(status: string) {
//   switch (status?.toLowerCase()) {
//     case 'pending':
//       return (
//         <div className="flex items-center">
//           <Badge color="warning" renderAsDot />
//           <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
//         </div>
//       );
//     case 'paid':
//       return (
//         <div className="flex items-center">
//           <Badge color="success" renderAsDot />
//           <Text className="ms-2 font-medium text-green-dark">{status}</Text>
//         </div>
//       );
//     case 'overdue':
//       return (
//         <div className="flex items-center">
//           <Badge color="danger" renderAsDot />
//           <Text className="ms-2 font-medium text-red-dark">{status}</Text>
//         </div>
//       );
//     default:
//       return (
//         <div className="flex items-center">
//           <Badge renderAsDot className="bg-gray-400" />
//           <Text className="ms-2 font-medium text-gray-600">{status}</Text>
//         </div>
//       );
//   }
// };

function getBalanceBadge(value: string) {
  const amount: any = parseFloat(value?.replace('$', ''));
  
  switch (amount > 0 ? 'plus' : amount < 0 ? 'overdue' : 'paid') {
    case 'plus':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-green-dark">$ {amount}.00</Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-red-dark">$ {amount}.00</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-gray-600">$ {amount}.00</Text>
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
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Select All'}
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
    title: <HeaderCell title="Schüler" />,
    dataIndex: 'student',
    key: 'student',
    width: 250,
    hidden: 'student',

    render: (_: string, row: any) => (
      <AvatarCard
        src={row.avatar}
        name={row.first_name + ' ' + row.last_name}
        description={`ID: ${row.id}`}
      />
    ),
  },
  {
    title: <HeaderCell title="E-Mail" />,
    dataIndex: 'email',
    key: 'email',
    width: 250,
    render: (email: string) => email.toLowerCase(),
  },
  {
    title: (
      <HeaderCell
        title="Anmeldedatum"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'registered_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('registered_at'),
    dataIndex: 'registered_at',
    key: 'registered_at',
    width: 200,
    render: (value: Date) => <DateCell date={value} />,
  },
  {
    title: (
      <HeaderCell
        title="Klasse"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'classes'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('classes'),
    dataIndex: 'classes',
    key: 'classes',
    width: 200,
    render: (value: any[]) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        Klasse {value?.map((item) => item.name).join(', ')}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Filiale" />,
    dataIndex: 'branch',
    key: 'branch',
    width: 200,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value?.name}
        </Text>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title="Saldo"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'amount'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('amount'),
    dataIndex: 'amount',
    key: 'amount',
    width: 120,
    render: (value: string) => getBalanceBadge(value),
  },
  // {
  //   title: <HeaderCell title="Status" />,
  //   dataIndex: 'status',
  //   key: 'status',
  //   width: 120,
  //   render: (value: string) => getStatusBadge(value),
  // },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <Tooltip
          size="sm"
          content={() => 'Schüler bearbeiten'}
          placement="top"
          color="invert"
        >
          <Link href={routes.fsManager.fahrschueler.update(row.id)}>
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
          content={() => 'Schüler ansehen'}
          placement="top"
          color="invert"
        >
          <Link href={routes.fsManager.fahrschueler.details(row.id)}>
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
        <DeletePopover
          title={`Schüler löschen`}
          description={`Möchtest de den Schüler ${row.first_name} ${row.last_name} wirklich löschen?`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
