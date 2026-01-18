'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { DashboardTranslationFn } from '@/types/i18n';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import React from 'react';
import dynamic from 'next/dynamic';
import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { IoArchiveOutline, IoDocumentTextOutline } from 'react-icons/io5';
import { MdSettingsBackupRestore } from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { PiCopySimpleLight } from 'react-icons/pi';
import { RiAddFill } from 'react-icons/ri';
import { LuPencil } from 'react-icons/lu';

// Dynamically import heavy dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

function getStatusBadge(status: string, t: DashboardTranslationFn) {
  const statusKey = status?.toUpperCase();

  // Map status to badge color and translation key
  const statusConfig: Record<
    string,
    { color?: string; className?: string; textClass: string; labelKey: string }
  > = {
    ACTIVE: {
      color: 'success',
      textClass: 'text-green-dark',
      labelKey: 'table.status.active',
    },
    INACTIVE: {
      color: 'warning',
      textClass: 'text-orange-dark',
      labelKey: 'table.status.inactive',
    },
    QUIT: {
      color: 'danger',
      textClass: 'text-red-dark',
      labelKey: 'table.status.quit',
    },
    TRANSFERRED_OUT: {
      className: 'bg-blue-400',
      textClass: 'text-blue-600',
      labelKey: 'table.status.transferredOut',
    },
    TRANSFERRED_IN: {
      className: 'bg-cyan-400',
      textClass: 'text-cyan-600',
      labelKey: 'table.status.transferredIn',
    },
    COMPLETED: {
      className: 'bg-emerald-500',
      textClass: 'text-emerald-700',
      labelKey: 'table.status.completed',
    },
    SUSPENDED: {
      color: 'danger',
      textClass: 'text-red-dark',
      labelKey: 'table.status.suspended',
    },
    ARCHIVED: {
      className: 'bg-gray-400',
      textClass: 'text-gray-600',
      labelKey: 'table.status.archived',
    },
  };

  const config = statusConfig[statusKey] || {
    className: 'bg-gray-400',
    textClass: 'text-gray-600',
    labelKey: '',
  };

  const label = config.labelKey ? t(config.labelKey) : status;

  return (
    <div className="flex items-center">
      <Badge
        {...(config.color ? { color: config.color as any } : {})}
        {...(config.className ? { className: config.className } : {})}
        renderAsDot
      />
      <Text className={`ms-2 font-medium ${config.textClass}`}>{label}</Text>
    </div>
  );
}

function getBalanceBadge(value: string) {
  // Round the amount to 2 decimal places
  const amount: number = parseFloat(value);

  switch (amount > 0 ? 'plus' : amount < 0 ? 'overdue' : 'paid') {
    case 'plus':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-green-dark">
            € {amount.toFixed(2)}
          </Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-red-dark">
            € {amount.toFixed(2)}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Text className="ms-2 font-medium text-gray-600">
            € {amount.toFixed(2)}
          </Text>
        </div>
      );
  }
}

function GetStatusBadge(status: string, newText: string) {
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
          {newText}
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
          {newText}
        </Badge>
      );
  }
}

type Columns = {
  students: TStudent[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onArchiveItem?: (id: string) => void;
  onRestoreItem?: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onCopy?: (value: string) => void;
  onViewStudent?: (student: TStudent) => void;
  onUpdateStudent?: (student: TStudent) => void;
  onNewEntry?: (student: TStudent) => void;
  onViewDocuments?: (student: TStudent) => void;
  t: DashboardTranslationFn; // Translation function with proper typing
};

// getColumns must be a plain function, not a hook!
export const getColumns = ({
  students,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  t,
  ...props
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t('table.columns.selectAll')}
          onChange={handleSelectAll}
          checked={checkedItems.length === students.length}
          value={checkedItems.length === students.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    render: (_: unknown, row: TStudent) => {
      return (
        <div className="inline-flex ps-2">
          <CheckboxComponent
            className="cursor-pointer"
            checked={checkedItems.includes(row.id)}
            value={checkedItems.includes(row.id)}
            {...(onChecked && { onChange: () => onChecked(row.id) })}
          />
        </div>
      );
    },
    fixed: 'left',
  },
  {
    title: <HeaderCell title={t('table.columns.studentId')} />,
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
        title={t('table.columns.student')}
      />
    ),
    dataIndex: 'student',
    key: 'student',
    width: 350,
    onHeaderCell: () => onHeaderCellClick('first_name'),
    render: (_: string, row: TStudent) => (
      <AvatarCard
        src={row.image?.url ?? ''}
        name={row.first_name + ' ' + row.last_name}
        description={`${row.email}`}
        // Render badge if created within the last 5 days
        badge={
          new Date(row.created_at) >
            new Date(Date.now() - 120 * 60 * 60 * 1000) &&
          GetStatusBadge('Neu', t('table.badges.new'))
        }
      />
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.registrationDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' &&
          sortConfig?.key === 'registration_date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('registration_date'),
    dataIndex: 'registration_date',
    key: 'registration_date',
    width: 200,
    render: (value: Date) => <DateCell date={value} />,
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.birthDate')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'birthday'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('birthday'),
    dataIndex: 'birthday',
    key: 'birthday',
    width: 200,
    render: (value: Date) => <DateCell hideTime date={value} />,
  },
  {
    title: <HeaderCell title={t('table.columns.class')} />,
    dataIndex: 'class',
    key: 'class',
    width: 170,
    render: (_: string, row: TStudent) => (
      <Text className="font-medium text-gray-700 dark:text-gray-600">
        Klasse{' '}
        {row?.classes?.length
          ? row?.classes.map((x) => x.name).join(', ')
          : row.class}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.columns.branch')} />,
    dataIndex: 'branch',
    key: 'branch',
    width: 200,
    render: (value: TBranch) => {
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
        title={t('table.columns.balance')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'balance'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('balance'),
    dataIndex: 'balance',
    key: 'balance',
    width: 120,
    render: (value: string) => getBalanceBadge(value),
  },
  {
    title: <HeaderCell title={t('table.columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => getStatusBadge(value, t),
  },
  {
    title: <HeaderCell title={t('table.columns.phone')} />,
    dataIndex: 'telephone',
    key: 'telephone',
    hidden: true,
    width: 200,
    render: (value: string | undefined) => {
      return (
        <Text className="font-medium text-gray-800 dark:text-gray-800">
          +{value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.columns.gender')} />,
    dataIndex: 'gender',
    key: 'gender',
    hidden: true,
    width: 150,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.columns.language')} />,
    dataIndex: 'language',
    key: 'language',
    width: 150,
    hidden: true,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.columns.birthPlace')} />,
    dataIndex: 'place_of_birth',
    key: 'place_of_birth',
    width: 150,
    hidden: true,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-800 dark:text-gray-800">
          {value}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.columns.visualAid')} />,
    dataIndex: 'visual_aid',
    key: 'visual_aid',
    width: 110,
    hidden: true,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-700 dark:text-gray-600">
          {value ? t('table.badges.yes') : t('table.badges.no')}
        </Text>
      );
    },
  },
  {
    fixed: 'right',
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: TStudent) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {/* View button - requires READ permission */}
        {props.onViewStudent && (
          <Tooltip
            size="sm"
            content={() => t('table.actions.view')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className=" hover:!border-primary hover:text-primary"
              onClick={() => props.onViewStudent!(row)}
            >
              <HiOutlineEye className="h-4 w-4 opacity-60" />
            </ActionIcon>
          </Tooltip>
        )}
        <DropdownMenuComponent
          button={
            <Tooltip
              size="sm"
              content={() => t('table.actions.actions')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="cursor-pointer hover:!border-primary hover:text-primary"
              >
                <HiDotsVertical className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
          }
          section={[
            {
              title: t('table.actions.actions'),
              dropdownItems: [
                // New Entry - requires update permission
                ...(props.onNewEntry
                  ? [
                      {
                        title: t('table.actions.newEntry'),
                        description: t('table.actions.newEntryDesc'),
                        startContent: (
                          <RiAddFill className={cn(iconClasses, 'h-6 w-6')} />
                        ),
                        onClick: () => props.onNewEntry!(row),
                        color: 'primary' as const,
                      },
                    ]
                  : []),
                // Edit - requires update permission
                ...(props.onUpdateStudent
                  ? [
                      {
                        title: t('table.actions.edit'),
                        description: t('table.actions.editDesc'),
                        startContent: <LuPencil className={cn(iconClasses)} />,
                        onClick: () => props.onUpdateStudent!(row),
                        color: 'primary' as const,
                      },
                    ]
                  : []),
                // View Documents - always visible if handler provided
                ...(props.onViewDocuments
                  ? [
                      {
                        title: t('table.actions.viewDocuments'),
                        description: t('table.actions.viewDocumentsDesc'),
                        startContent: (
                          <IoDocumentTextOutline className={cn(iconClasses)} />
                        ),
                        onClick: () => props.onViewDocuments!(row),
                        color: 'primary' as const,
                      },
                    ]
                  : []),
                // Copy ID - always visible
                {
                  title: t('table.actions.copyId'),
                  description: t('table.actions.copyIdDesc'),
                  startContent: (
                    <PiCopySimpleLight className={`${iconClasses}`} />
                  ),
                  onClick: () => props.onCopy && props.onCopy(row.id),
                  color: 'primary' as const,
                },
                // Archive/Restore - requires update permission
                ...(props.onArchiveItem && props.onRestoreItem
                  ? [
                      {
                        onClick: () =>
                          row.status !== 'ARCHIVED'
                            ? props.onArchiveItem!(row.id)
                            : props.onRestoreItem!(row.id),
                        color: 'warning' as const,
                        title:
                          row.status !== 'ARCHIVED'
                            ? t('table.actions.archive')
                            : t('table.actions.restore'),
                        description:
                          row.status !== 'ARCHIVED'
                            ? t('table.actions.archiveDesc')
                            : t('table.actions.restoreDesc'),
                        startContent:
                          row.status !== 'ARCHIVED' ? (
                            <IoArchiveOutline className={iconClasses} />
                          ) : (
                            <MdSettingsBackupRestore className={iconClasses} />
                          ),
                      },
                    ]
                  : []),
              ],
            },
            // Danger Zone - only show if delete permission exists
            ...(props.onDeleteItem
              ? [
                  {
                    title: t('table.actions.dangerZone'),
                    dropdownItems: [
                      {
                        title: t('table.actions.delete'),
                        description: t('table.actions.deleteDesc'),
                        startContent: (
                          <DeleteIcon
                            className={cn(iconClasses, 'text-danger')}
                          />
                        ),
                        onClick: () => props.onDeleteItem!(row.id),
                        className: 'text-danger',
                        color: 'danger' as const,
                      },
                    ],
                  },
                ]
              : []),
          ]}
        />
      </div>
    ),
  },
];
