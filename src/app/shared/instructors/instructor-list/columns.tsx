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
import { translateGender } from '@/utils/translate-gender';
import { TInstructor } from 'store/fs-manager/types';
import React from 'react';
import dynamic from 'next/dynamic';
import { getSelectOptions } from '@/utils/format-select-options';
import { truncateText } from '@/utils/trucate-text';

// Dynamically import heavy dropdown and select components for performance
const Select = dynamic(() => import('@/components/ui/select-dropdown'), {
  ssr: false,
});
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { IoArchiveOutline } from 'react-icons/io5';
import {
  MdOutlineEventAvailable,
  MdSettingsBackupRestore,
} from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';

function getStatusBadge(status: string, t?: any) {
  const statusUpper = status?.toUpperCase();
  const getTranslation = (key: string) =>
    t ? t(`instructorStatus.${key}`) : status;

  switch (statusUpper) {
    case 'DRAFT':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {getTranslation('draft')}
          </Text>
        </div>
      );
    case 'ACTIVE':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {getTranslation('active')}
          </Text>
        </div>
      );
    case 'INACTIVE':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {getTranslation('inactive')}
          </Text>
        </div>
      );
    case 'ARCHIVED':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {getTranslation('archived')}
          </Text>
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

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

function GetStatusBadge(status: string, t?: any) {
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
          {t?.('table.columns.new') || status}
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
  // View handler - optional to support permission-based hiding (requires READ permission)
  onView?: (instructor: TInstructor) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t?: any;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onUpdate?: (instructor: TInstructor) => void;
  onArchiveItem?: (id: string) => void;
  onRestoreItem?: (id: string) => void;
  onOpenAvailability?: (instructor: TInstructor) => void;
};

// getColumns must be a plain function, not a hook!
export const getColumns = ({
  instructors,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  t,
  ...props
}: Columns) => [
  {
    fixed: 'left',
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t?.('table.columns.selectAll') || 'Select All'}
          onChange={handleSelectAll}
          checked={checkedItems.length === instructors.length}
          value={checkedItems.length === instructors.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    render: (_: any, row: any) => {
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
        title={t?.('table.columns.instructor') || 'Instructor'}
      />
    ),
    dataIndex: 'instructor',
    key: 'instructor',
    width: 350,
    onHeaderCell: () => onHeaderCellClick('first_name'),
    render: (_: string, row: TInstructor) => {
      return (
        <AvatarCard
          className={`${row.archived_at && 'opacity-40'}`}
          src={row.image?.url ?? ''}
          name={row.first_name + ' ' + row.last_name}
          description={`${row.email}`}
          // Render badge if created within the last 5 days
          badge={
            new Date(row.created_at) >
              new Date(Date.now() - 120 * 60 * 60 * 1000) &&
            GetStatusBadge('Neu', t)
          }
        />
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t?.('table.columns.createdDate') || 'Created Date'}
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
    render: (value: Date, row: TInstructor) => (
      <DateCell className={`${row.archived_at && 'opacity-40'}`} date={value} />
    ),
  },
  {
    title: (
      <HeaderCell
        title={t?.('table.columns.birthDate') || 'Birth Date'}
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
    render: (value: Date, row: TInstructor) => (
      <DateCell
        className={`${row.archived_at && 'opacity-40'}`}
        hideTime
        date={value}
      />
    ),
    hidden: true,
  },
  {
    title: (
      <HeaderCell
        title={t?.('table.columns.trainingClasses') || 'Training Classes'}
      />
    ),
    dataIndex: 'class',
    key: 'class',
    width: 200,
    render: (_: string[], row: TInstructor) => {
      const options = getSelectOptions(row.classes, 'name', 'id');
      return (
        <>
          <Select
            options={options}
            name={t?.('table.columns.trainingClasses') || 'Training Classes'}
            onChange={() => null}
            value={options[0]?.value}
            aria-label={
              t?.('table.columns.trainingClasses') || 'Training Classes'
            }
            className={`opacity-80 ${
              row.archived_at && 'opacity-40'
            } w-[150px]`}
            placeholder={
              !options.length
                ? t?.('table.columns.notAssignedYet') || 'Not assigned yet'
                : options[0].label
            }
            isReadOnly
          />
        </>
      );
    },
  },
  {
    title: <HeaderCell title={t?.('table.columns.vehicles') || 'Vehicles'} />,
    dataIndex: 'vehicles',
    key: 'vehicles',
    width: 300,
    hidden: true,
    render: (_: string[], row: TInstructor) => {
      const options = (row.vehicles || []).map((v: any) => {
        const descParts = [v.license_plate, v.transmission].filter(Boolean);
        return {
          name: truncateText(v.name, { maxLength: 25, lang: 'de' }),
          value: v.id,
          label: truncateText(v.name, { maxLength: 25, lang: 'de' }),
          description: descParts.join(' · ') || undefined,
        };
      });
      return (
        <>
          <Select
            options={options}
            name={t?.('table.columns.vehicles') || 'Vehicles'}
            onChange={() => null}
            value={options[0]?.value}
            aria-label={t?.('table.columns.vehicles') || 'Vehicles'}
            className={`opacity-80 ${row.archived_at && 'opacity-40'}`}
            placeholder={
              !options.length
                ? t?.('table.columns.notAssignedYet') || 'Not assigned yet'
                : options[0].label
            }
            isReadOnly
          />
        </>
      );
    },
  },
  {
    title: <HeaderCell title={t?.('table.columns.phone') || 'Phone'} />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    hidden: true,
    render: (value: string, row: TInstructor) => (
      <Text
        className={`font-medium text-gray-700 ${
          row.archived_at && 'opacity-40'
        }`}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t?.('table.columns.gender') || 'Gender'} />,
    dataIndex: 'gender',
    key: 'gender',
    hidden: true,
    width: 150,
    render: (value: string, row: TInstructor) => {
      const translated = t ? translateGender(value, t) : value || '-';
      return (
        <Text
          className={`font-medium text-gray-700 ${
            row.archived_at && 'opacity-40'
          }`}
        >
          {translated}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={t?.('table.columns.status') || 'Status'} />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: string) => getStatusBadge(value, t),
  },
  {
    fixed: 'right',
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: TInstructor) => {
      // Build action items conditionally based on available handlers
      const actionItems = [
        // View - only if user has read permission
        ...(props.onView
          ? [
              {
                title: t?.('table.columns.view') || 'View',
                description:
                  t?.('table.columns.viewInstructor') ||
                  'View instructor details',
                startContent: (
                  <HiOutlineEye className="pointer-events-none h-5 w-5 flex-shrink-0 text-default-500" />
                ),
                onClick: () => props.onView!(row),
                color: 'primary' as const,
              },
            ]
          : []),
        // Edit - only if user has update permission and not archived
        ...(props.onUpdate && row.status !== 'ARCHIVED'
          ? [
              {
                title: t?.('table.columns.edit') || 'Edit',
                description:
                  t?.('table.columns.editInstructor') ||
                  'Update instructor information',
                startContent: <LuPencil className={cn(iconClasses)} />,
                onClick: () => props.onUpdate!(row),
                color: 'primary' as const,
              },
            ]
          : []),
        // Availability - only if user has update permission and not archived
        ...(props.onOpenAvailability && row.status !== 'ARCHIVED'
          ? [
              {
                title: t?.('table.columns.availability') || 'Availability',
                description:
                  t?.('table.columns.viewEditAvailability') ||
                  'View and edit availability',
                startContent: (
                  <MdOutlineEventAvailable className={cn(iconClasses)} />
                ),
                onClick: () => props.onOpenAvailability!(row),
                color: 'primary' as const,
              },
            ]
          : []),
      ];

      // Build danger zone items conditionally
      const dangerItems = [
        // Archive/Restore - only if user has update permission
        ...(props.onArchiveItem || props.onRestoreItem
          ? [
              {
                onClick: () =>
                  row.status !== 'ARCHIVED'
                    ? props.onArchiveItem?.(row.id)
                    : props.onRestoreItem?.(row.id),
                color: 'warning' as const,
                title:
                  row.status !== 'ARCHIVED'
                    ? t?.('table.columns.archive') || 'Archive'
                    : t?.('table.columns.restore') || 'Restore',
                description:
                  row.status !== 'ARCHIVED'
                    ? t?.('table.columns.archiveInstructor') ||
                      'Archive this instructor'
                    : t?.('table.columns.restoreInstructor') ||
                      'Restore this instructor',
                startContent:
                  row.status !== 'ARCHIVED' ? (
                    <IoArchiveOutline
                      className={cn(iconClasses, 'text-warning')}
                    />
                  ) : (
                    <MdSettingsBackupRestore className={iconClasses} />
                  ),
              },
            ]
          : []),
        // Delete - only if user has delete permission
        ...(props.onDeleteItem
          ? [
              {
                title: t?.('table.columns.delete') || 'Delete',
                description:
                  t?.('table.columns.deleteInstructor') ||
                  'Permanently delete this instructor',
                startContent: (
                  <DeleteIcon className={cn(iconClasses, 'text-danger')} />
                ),
                onClick: () => props.onDeleteItem!(row.id),
                className: 'text-danger',
                color: 'danger' as const,
              },
            ]
          : []),
      ];

      // Build sections - only include danger zone if it has items
      const sections = [
        {
          title: t?.('table.columns.actions') || 'Actions',
          dropdownItems: actionItems,
        },
        ...(dangerItems.length > 0
          ? [
              {
                title: t?.('table.columns.dangerZone') || 'Danger Zone',
                dropdownItems: dangerItems,
              },
            ]
          : []),
      ];

      return (
        <div className="flex items-center justify-end gap-3 pe-3">
          {/* View button - requires READ permission */}
          {props.onView && (
            <Tooltip
              size="sm"
              content={() => t?.('table.columns.view') || 'View'}
              placement="top"
              color="invert"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className=" hover:!border-primary hover:text-primary"
                onClick={() => props.onView!(row)}
              >
                <HiOutlineEye className="h-4 w-4 opacity-60" />
              </ActionIcon>
            </Tooltip>
          )}
          <DropdownMenuComponent
            button={
              <Tooltip
                size="sm"
                content={() => t?.('table.columns.actions') || 'Actions'}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  tag="span"
                  size="sm"
                  variant="outline"
                  className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
                >
                  <HiDotsVertical className="h-4 w-4 opacity-60" />
                </ActionIcon>
              </Tooltip>
            }
            section={sections}
          />
        </div>
      );
    },
  },
];
