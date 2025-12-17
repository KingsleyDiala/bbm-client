'use client';

// import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import { TUser, UserStatus } from '@/data/api/helper/user';
import { parseISO } from 'date-fns';
import TrashIcon from '@/components/icons/trash';

function getStatusBadge(status: UserStatus) {
  switch (status) {
    case UserStatus.DEACTIVATED:
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          {/* <Text className="ms-2 font-medium text-orange-dark">{status}</Text> */}
          <Text className="ms-2 font-medium text-red-dark">{status}</Text>
        </div>
      );
    case UserStatus.ACTIVE:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case UserStatus.PENDING:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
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
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onEdit: (user: TUser) => void;
  t: any;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onEdit,
  t,
}: Columns) => {
  return [
    {
      title: (
        <div className="flex items-center gap-3 whitespace-nowrap ps-2">
          <Checkbox
            title={t('columns.selectAll')}
            onChange={handleSelectAll}
            checked={checkedItems.length === data.length}
            className="cursor-pointer"
          />
        </div>
      ),
      dataIndex: 'checked',
      key: 'checked',
      width: 30,
      render: (_: any, row: TUser) => (
        <div className="inline-flex ps-4">
          <Checkbox
            className="cursor-pointer"
            checked={checkedItems.includes(row.id)}
            {...(onChecked && { onChange: () => onChecked(row.id) })}
          />
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('columns.name')} />,
      dataIndex: 'first_name',
      key: 'first_name',
      width: 250,
      render: (_: string, user: TUser) => (
        <AvatarCard
          src={user.image?.url ?? ''}
          name={`${user.first_name} ${user.middle_name} ${user.last_name}`}
          description={user.email ?? ''}
        />
      ),
    },
    // {
    //   title: (
    //     <HeaderCell
    //       title="Role"
    //       sortable
    //       ascending={
    //         sortConfig?.direction === 'asc' && sortConfig?.key === 'role'
    //       }
    //     />
    //   ),
    //   onHeaderCell: () => onHeaderCellClick('role'),
    //   dataIndex: 'role',
    //   key: 'role',
    //   width: 250,
    //   render: (role: string) => role,
    // },

    {
      title: (
        <HeaderCell
          title={t('columns.phone')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'phone'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('phone'),
      dataIndex: 'phone',
      key: 'phone',
      width: 200,
      render: (value: string) => value,
    },

    {
      title: (
        <HeaderCell
          title={t('columns.activeDate')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'active_since'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('active_since'),
      dataIndex: 'active_since',
      key: 'active_since',
      width: 200,
      render: (value: string) => <DateCell hideTime date={parseISO(value)} />,
    },

    {
      title: (
        <HeaderCell
          title={t('columns.createdAt')}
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
      render: (value: string) => <DateCell date={parseISO(value)} />,
    },

    {
      title: <HeaderCell title={t('columns.status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: UserStatus) => getStatusBadge(status),
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      width: 140,
      render: (_: string, user: TUser) => (
        <div className="flex items-center justify-end gap-3 pe-3">
          <Tooltip
            size="sm"
            content={() => t('columns.editTooltip')}
            placement="top"
            color="invert"
          >
            {/* <Link href={routes.invoice.edit(user.id)}> */}
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
              onClick={() => onEdit(user)}
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
            {/* </Link> */}
          </Tooltip>
          <Tooltip
            size="sm"
            content={() => t('columns.deleteTooltip')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="hover:!border-gray-900 hover:text-gray-700"
              onClick={() => onDeleteItem(user.id)}
            >
              <TrashIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];
};
