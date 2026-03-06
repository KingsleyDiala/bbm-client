'use client';

// import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import { TUser, UserStatus } from '@/data/api/helper/user';
import { AccountRole } from '@/utils/api-core';
import { parseISO } from 'date-fns';
import TrashIcon from '@/components/icons/trash';
import SelectBox, { SelectOption } from '@/components/ui/select';
import { useUpdateUserStatus } from '@/hooks/api/use-users';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import { formatRoleName } from '@/utils/format-helpers';

/**
 * Status color mapping
 */
const statusColors: Record<UserStatus, string> = {
  [UserStatus.ACTIVE]: 'bg-green-500',
  [UserStatus.PENDING]: 'bg-amber-500',
  [UserStatus.DEACTIVATED]: 'bg-red-500',
};

/**
 * Render status option with color dot
 */
function StatusOptionLabel({ name, color }: { name: string; color: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('h-2.5 w-2.5 rounded-full', color)} />
      {name}
    </span>
  );
}

/**
 * Inline status select component for table cell
 */
function StatusSelect({
  userId,
  currentStatus,
}: {
  userId: string;
  currentStatus: UserStatus;
}) {
  const t = useTranslations('roles');
  const updateStatus = useUpdateUserStatus();

  const statusOptions: SelectOption[] = [
    {
      name: t('statusNames.ACTIVE'),
      value: UserStatus.ACTIVE,
      label: (
        <StatusOptionLabel
          name={t('statusNames.ACTIVE')}
          color={statusColors[UserStatus.ACTIVE]}
        />
      ),
    },
    {
      name: t('statusNames.PENDING'),
      value: UserStatus.PENDING,
      label: (
        <StatusOptionLabel
          name={t('statusNames.PENDING')}
          color={statusColors[UserStatus.PENDING]}
        />
      ),
    },
    {
      name: t('statusNames.DEACTIVATED'),
      value: UserStatus.DEACTIVATED,
      label: (
        <StatusOptionLabel
          name={t('statusNames.DEACTIVATED')}
          color={statusColors[UserStatus.DEACTIVATED]}
        />
      ),
    },
  ];

  const currentOption =
    statusOptions.find((opt) => opt.value === currentStatus) || null;

  const handleChange = (option: SelectOption | null) => {
    if (option && option.value !== currentStatus) {
      updateStatus.mutate({
        userId,
        status: option.value as UserStatus,
      });
    }
  };

  return (
    <SelectBox
      color="primary"
      options={statusOptions}
      value={currentOption}
      onChange={handleChange}
      size="sm"
      displayValue={(val: SelectOption | null) =>
        val ? (
          <StatusOptionLabel
            name={val.name}
            color={statusColors[val.value as UserStatus]}
          />
        ) : null
      }
      getOptionDisplayValue={(opt) => opt.label}
      selectClassName="h-9 min-w-[145px]"
      className={cn(updateStatus.isPending && 'pointer-events-none opacity-50')}
    />
  );
}

/**
 * Read-only status badge for users without UPDATE_USERS permission
 */
function StatusBadge({ status }: { status: UserStatus }) {
  const t = useTranslations('roles');
  const colorMap: Record<UserStatus, 'success' | 'warning' | 'danger'> = {
    [UserStatus.ACTIVE]: 'success',
    [UserStatus.PENDING]: 'warning',
    [UserStatus.DEACTIVATED]: 'danger',
  };

  return (
    <Badge variant="flat" color={colorMap[status]} size="sm">
      <span className="flex items-center gap-1.5">
        <span
          className={cn('h-2 w-2 rounded-full', statusColors[status])}
        />
        {t(`statusNames.${status}`)}
      </span>
    </Badge>
  );
}

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (user: TUser) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onEdit: (user: TUser) => void;
  t: any;
  canUpdate: boolean;
  canDelete: boolean;
  currentUserId?: string;
  isSuperAdmin?: boolean;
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
  canUpdate,
  canDelete,
  currentUserId,
  isSuperAdmin,
}: Columns) => {
  const hasActions = canUpdate || canDelete;

  /**
   * Check if a user row can be deleted:
   * - Cannot delete yourself
   * - Cannot delete a SUPER_ADMIN unless you are also a SUPER_ADMIN
   */
  const canDeleteUser = (user: TUser) => {
    if (!canDelete) return false;
    if (user.id === currentUserId) return false;
    const userIsSuperAdmin = user.roles?.some(
      (r) => r.role?.name === 'SUPER_ADMIN'
    );
    if (userIsSuperAdmin && !isSuperAdmin) return false;
    return true;
  };

  return [
    // Checkbox column — only show if user can delete (bulk operations)
    ...(canDelete
      ? [
          {
            title: (
              <div className="inline-flex ps-4">
                <CheckboxComponent
                  onChange={handleSelectAll}
                  checked={checkedItems.length === data.length}
                  value={checkedItems.length === data.length}
                  className="cursor-pointer"
                />
              </div>
            ),
            dataIndex: 'checked',
            key: 'checked',
            width: 50,
            render: (_: any, row: TUser) => {
              const deletable = canDeleteUser(row);
              return (
                <div className="inline-flex ps-4">
                  {deletable ? (
                    <CheckboxComponent
                      className="cursor-pointer"
                      checked={checkedItems.includes(row.id)}
                      value={checkedItems.includes(row.id)}
                      {...(onChecked && { onChange: () => onChecked(row.id) })}
                    />
                  ) : (
                    <div className="h-4 w-4" />
                  )}
                </div>
              );
            },
          },
        ]
      : []),
    {
      title: <HeaderCell title={t('columns.name')} />,
      dataIndex: 'first_name',
      key: 'first_name',
      width: 350,
      render: (_: string, user: TUser) => (
        <AvatarCard
          src={user.image?.url ?? ''}
          name={[user.first_name, user.middle_name, user.last_name].filter(Boolean).join(' ')}
          description={user.email ?? ''}
        />
      ),
    },
    {
      title: <HeaderCell title={t('columns.role')} />,
      dataIndex: 'roles',
      key: 'roles',
      width: 180,
      render: (roles: AccountRole[]) => (
        <div className="flex flex-wrap gap-1">
          {roles && roles.length > 0 ? (
            roles.map((accountRole) => (
              <Badge
                key={accountRole.id}
                variant="flat"
                color="primary"
                size="sm"
              >
                {formatRoleName(accountRole.role.name)}
              </Badge>
            ))
          ) : (
            <Text className="text-gray-400">-</Text>
          )}
        </div>
      ),
    },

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
      width: 160,
      render: (status: UserStatus, user: TUser) =>
        canUpdate && user.id !== currentUserId ? (
          <StatusSelect userId={user.id} currentStatus={status} />
        ) : (
          <StatusBadge status={status} />
        ),
    },

    // Action column — only show if user has edit or delete permissions
    ...(hasActions
      ? [
          {
            title: <></>,
            dataIndex: 'action',
            key: 'action',
            width: 140,
            render: (_: string, user: TUser) => (
              <div className="flex items-center justify-end gap-3 pe-3">
                {canUpdate && (
                  <Tooltip
                    size="sm"
                    content={() => t('columns.editTooltip')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      tag="span"
                      size="sm"
                      variant="outline"
                      className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
                      onClick={() => onEdit(user)}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canDeleteUser(user) && (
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
                      onClick={() => onDeleteItem(user)}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];
};
