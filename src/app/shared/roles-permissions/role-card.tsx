'use client';

import { useTranslations } from 'next-intl';
import {
  PiDotsThreeBold,
  PiLockSimpleBold,
  PiTrashBold,
  PiPencilSimpleBold,
  PiUserPlusBold,
  PiUserMinusBold,
} from 'react-icons/pi';
import { Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import UserCog from '@/components/icons/user-cog';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@heroui/react';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { Tooltip } from '@/components/ui/tooltip';
import ModalButton from '@/app/shared/modal-button';
import EditRole from '@/app/shared/roles-permissions/edit-role';
import AddUsersToRole from '@/app/shared/roles-permissions/add-users-to-role';
import RemoveUsersFromRole from '@/app/shared/roles-permissions/remove-users-from-role';
import DeleteRoleConfirmation from '@/app/shared/roles-permissions/delete-role-confirmation';
import { TRole } from '@/data/api/helper/roles';
import { useAuth } from '@/hooks/use-auth';

// Color palette for roles based on name hash
const roleColors = [
  '#2465FF', // Blue
  '#F5A623', // Orange
  '#11A849', // Green
  '#8A63D2', // Purple
  '#FF1A1A', // Red
  '#0070F3', // Light Blue
  '#4E36F5', // Indigo
  '#FF6B6B', // Coral
];

function getRoleColor(name: string): string {
  const hash = name
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return roleColors[hash % roleColors.length];
}

/**
 * Convert role name from UPPER_CASE to Title Case
 * e.g., "ADMIN" -> "Admin", "FS_MANAGER" -> "Fs Manager"
 */
function formatRoleName(name: string): string {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

interface RoleCardProps {
  role: TRole;
  className?: string;
}

export default function RoleCard({ role, className }: RoleCardProps) {
  const t = useTranslations('roles');
  const { openModal } = useStackedModal();
  const { isRole } = useAuth();

  const color = getRoleColor(role.name);
  const isSystemRole = role.is_system;
  const isSuperAdmin = isRole.superAdmin();

  // SUPER_ADMIN can edit system roles, others cannot
  const canEditRole = !isSystemRole || isSuperAdmin;
  // No one can delete system roles
  const canDeleteRole = !isSystemRole;

  const handleDelete = () => {
    openModal(
      <DeleteRoleConfirmation
        roleId={role.id}
        roleName={role.name}
        formattedRoleName={formatRoleName(role.name)}
        userCount={role.user_count}
      />,
      { size: 'sm' }
    );
  };

  return (
    <div className={cn('rounded-lg border border-gray-200 p-6', className)}>
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="grid h-10 w-10 place-content-center rounded-lg text-gray-0"
            style={{ backgroundColor: color }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M7 6.5H16.75C18.8567 6.5 19.91 6.5 20.6667 7.00559C20.9943 7.22447 21.2755 7.50572 21.4944 7.83329C21.935 8.49268 21.9916 8.96506 21.9989 10.5M12 6.5L11.3666 5.23313C10.8418 4.18358 10.3622 3.12712 9.19926 2.69101C8.6899 2.5 8.10802 2.5 6.94427 2.5C5.1278 2.5 4.21956 2.5 3.53806 2.88032C3.05227 3.15142 2.65142 3.55227 2.38032 4.03806C2 4.71956 2 5.6278 2 7.44427V10.5C2 15.214 2 17.5711 3.46447 19.0355C4.8215 20.3926 6.44493 20.4927 10.5 20.5H11"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M15.59 18.9736C14.9612 19.3001 13.3126 19.9668 14.3167 20.801C14.8072 21.2085 15.3536 21.4999 16.0404 21.4999H19.9596C20.6464 21.4999 21.1928 21.2085 21.6833 20.801C22.6874 19.9668 21.0388 19.3001 20.41 18.9736C18.9355 18.208 17.0645 18.208 15.59 18.9736Z"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path
                d="M20 14.4378C20 15.508 19.1046 16.3756 18 16.3756C16.8954 16.3756 16 15.508 16 14.4378C16 13.3676 16.8954 12.5 18 12.5C19.1046 12.5 20 13.3676 20 14.4378Z"
                stroke="currentColor"
                strokeWidth="1.3"
              />
            </svg>
          </span>
          <div className="flex items-center gap-2">
            <Title as="h4" className="font-medium">
              {formatRoleName(role.name)}
            </Title>
            {isSystemRole && (
              <Tooltip
                content={() =>
                  isSuperAdmin
                    ? t('protectedTooltipSuperAdmin')
                    : t('protectedTooltip')
                }
                placement="top"
              >
                <span className="text-gray-400">
                  <PiLockSimpleBold className="h-4 w-4" />
                </span>
              </Tooltip>
            )}
          </div>
        </div>
        {/* Show dropdown if user can edit OR delete the role */}
        {(canEditRole || canDeleteRole) && (
          <Dropdown backdrop="opaque" placement="bottom-end">
            <DropdownTrigger>
              <ActionIcon variant="text" className="ml-auto h-auto w-auto p-1">
                <PiDotsThreeBold className="h-auto w-6" />
              </ActionIcon>
            </DropdownTrigger>
            <DropdownMenu
              aria-label={t('roleActions')}
              className="w-48"
              itemClasses={{
                base: 'gap-2 p-2 text-xs sm:text-sm data-[hover=true]:bg-gray-100 rounded-md',
              }}
              items={[
                // User management options - available when role can be edited
                ...(canEditRole
                  ? [
                      {
                        key: 'add-user',
                        label: t('addUser'),
                        icon: <PiUserPlusBold className="h-4 w-4" />,
                        onPress: () =>
                          openModal(
                            <AddUsersToRole
                              roleId={role.id}
                              roleName={role.name}
                            />,
                            { size: 'md' }
                          ),
                      },
                    ]
                  : []),
                ...(canEditRole && role.user_count > 0
                  ? [
                      {
                        key: 'remove-user',
                        label: t('removeUser'),
                        icon: <PiUserMinusBold className="h-4 w-4" />,
                        onPress: () =>
                          openModal(
                            <RemoveUsersFromRole
                              roleId={role.id}
                              roleName={role.name}
                            />,
                            { size: 'md' }
                          ),
                      },
                    ]
                  : []),
                ...(canEditRole
                  ? [
                      {
                        key: 'edit-role',
                        label: t('editRole'),
                        icon: <PiPencilSimpleBold className="h-4 w-4" />,
                        onPress: () =>
                          openModal(<EditRole roleId={role.id} />, {
                            className: 'max-w-[1200px]',
                          }),
                      },
                    ]
                  : []),
                // Delete option - only for custom roles (not system roles)
                ...(canDeleteRole
                  ? [
                      {
                        key: 'delete-role',
                        label: t('deleteRole'),
                        icon: <PiTrashBold className="h-4 w-4" />,
                        onPress: handleDelete,
                        className: 'text-red-600',
                      },
                    ]
                  : []),
              ]}
            >
              {(item) => (
                <DropdownItem
                  key={item.key}
                  startContent={item.icon}
                  onPress={item.onPress}
                  className={item.className}
                >
                  {item.label}
                </DropdownItem>
              )}
            </DropdownMenu>
          </Dropdown>
        )}
      </header>
      <div className="mt-4 flex flex-col gap-1">
        <span className="text-sm text-gray-500">
          {t('permissionsCount', { count: role.permissions.length })}
        </span>
        <span className="text-sm text-gray-500">
          {role.user_count > 0
            ? t('totalUsers', { count: role.user_count })
            : t('noUsers')}
        </span>
      </div>
      {role.description && (
        <p className="mt-2 line-clamp-2 text-sm text-gray-600">
          {role.description}
        </p>
      )}
      <ModalButton
        customSize="1200px"
        variant="outline"
        label={canEditRole ? t('editRole') : t('viewRole')}
        icon={<UserCog className="h-5 w-5" />}
        view={<EditRole roleId={role.id} readOnly={!canEditRole} />}
        className="items-center gap-1 text-gray-800 @lg:w-full lg:mt-6"
      />
    </div>
  );
}
