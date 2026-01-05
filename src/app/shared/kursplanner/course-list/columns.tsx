'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import {
  MdOutlineClass,
  MdSettingsBackupRestore,
  MdHistory,
  MdLock,
} from 'react-icons/md';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import Select from '@/components/ui/select-dropdown';
import { getSelectOptions } from '@/utils/format-select-options';
import { PiPlus, PiInfo, PiEye } from 'react-icons/pi';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import TrashIcon from '@/components/icons/trash';
import dynamic from 'next/dynamic';
import { HiDotsVertical } from 'react-icons/hi';
import { IoArchiveOutline } from 'react-icons/io5';
import cn from '@/utils/class-names';
import React from 'react';
import type { CommonTranslationFn } from '@/types/i18n';
import { getCourseProtectionStatus } from '@/utils/lesson-protection';

// Dynamically import heavy dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

function getStatusBadge(
  status: string,
  isLocked?: boolean,
  lockReason?: string,
  t?: CommonTranslationFn
) {
  const getLockIcon = () =>
    isLocked ? <MdLock className="h-4 w-4 text-amber-500" /> : null;

  // Map uppercase enum to display text
  const getDisplayText = (s: string) => {
    switch (s?.toUpperCase()) {
      case 'UPCOMING':
        return t?.('courseStatus.upcoming') || 'Upcoming';
      case 'IN_PROGRESS':
        return t?.('courseStatus.ongoing') || 'In Progress';
      case 'COMPLETED':
        return t?.('courseStatus.completed') || 'Completed';
      case 'ARCHIVED':
        return t?.('courseStatus.archived') || 'Archived';
      case 'CANCELLED':
        return t?.('courseStatus.cancelled') || 'Cancelled';
      default:
        return s;
    }
  };

  const displayText = getDisplayText(status);

  const badge = (() => {
    switch (status?.toUpperCase()) {
      case 'UPCOMING':
        return (
          <div className="flex items-center gap-1">
            {getLockIcon()}
            <Badge color="warning" renderAsDot />
            <Text className="ms-1 font-medium text-orange-dark">
              {displayText}
            </Text>
          </div>
        );
      case 'IN_PROGRESS':
        return (
          <div className="flex items-center gap-1">
            {getLockIcon()}
            <Badge color="info" renderAsDot />
            <Text className="ms-1 font-medium text-blue-dark">
              {displayText}
            </Text>
          </div>
        );
      case 'COMPLETED':
        return (
          <div className="flex items-center gap-1">
            {getLockIcon()}
            <Badge color="success" renderAsDot />
            <Text className="ms-1 font-medium text-green-dark">
              {displayText}
            </Text>
          </div>
        );
      case 'CANCELLED':
        return (
          <div className="flex items-center gap-1">
            {getLockIcon()}
            <Badge color="danger" renderAsDot />
            <Text className="ms-1 font-medium text-red-dark">
              {displayText}
            </Text>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1">
            {getLockIcon()}
            <Badge renderAsDot className="bg-gray-400" />
            <Text className="ms-1 font-medium text-gray-600">
              {displayText}
            </Text>
          </div>
        );
    }
  })();

  if (isLocked && lockReason) {
    return (
      <Tooltip
        size="sm"
        content={() => lockReason}
        placement="top"
        color="invert"
      >
        {badge}
      </Tooltip>
    );
  }

  return badge;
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
  onCourseInfo: (lessons: TLesson[], course: TTrainingCourse) => void;
  onUpdate: (course: TTrainingCourse) => void;
  onAddLesson: (course: TTrainingCourse) => void;
  onViewDetails: (course: TTrainingCourse) => void;
  onViewHistory: (course: TTrainingCourse) => void;
  t: CommonTranslationFn;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onRestoreItem,
  onCourseInfo,
  t,
  ...props
}: Columns) => {
  return [
    {
      title: (
        <div className="ps-2">
          <CheckboxComponent
            label={t('table.columns.selectAll')}
            onChange={handleSelectAll}
            checked={checkedItems.length === data.length}
            value={checkedItems.length === data.length}
            className="cursor-pointer"
          />
        </div>
      ),
      dataIndex: 'checked',
      key: 'checked',
      width: 60,
      render: (_: any, row: TTrainingCourse) => (
        <div className="inline-flex ps-2">
          <CheckboxComponent
            className="cursor-pointer"
            checked={checkedItems.includes(row.id)}
            value={checkedItems.includes(row.id)}
            {...(onChecked && { onChange: () => onChecked(row.id) })}
          />
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('table.columns.designation')} />,
      dataIndex: 'name',
      key: 'name',
      width: 400,

      render: (_: string, row: TTrainingCourse) => (
        <AvatarCard
          className={`${row.archived_at && 'opacity-40'}`}
          src={<MdOutlineClass className="h-8 w-8" />}
          name={row.name}
          description={`ID: ${row.id}`}
        />
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.start')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'start_date'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('start_date'),
      dataIndex: 'start_date',
      key: 'start_date',
      width: 200,
      render: (value: Date, row: TTrainingCourse) => (
        <div className={`${row.archived_at && 'opacity-40'}`}>
          <DateCell hideTime date={value} />
        </div>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.end')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'end_date'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('end_date'),
      dataIndex: 'end_date',
      key: 'end_date',
      width: 200,
      render: (value: Date, row: TTrainingCourse) => (
        <div className={`${row.archived_at && 'opacity-40'}`}>
          <DateCell hideTime date={value} />
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('table.columns.lessons')} />,
      dataIndex: 'lessons',
      key: 'lessons',
      width: 120,
      render: (_: any, row: TTrainingCourse) => (
        <div className={cn(row.archived_at && 'opacity-40')}>
          <Text className="font-medium">{row.lessons?.length || 0}</Text>
        </div>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.branch')}
          sortable={false}
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'branch'
          }
        />
      ),
      dataIndex: 'branch',
      key: 'branch',
      width: 250,
      render: (_: string, row: TTrainingCourse) => (
        <Text
          className={`${
            row.archived_at && 'opacity-40'
          } font-medium text-gray-700 dark:text-gray-600`}
        >
          {row.branch?.name}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.maxParticipants')}
          sortable={false}
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'max_participants'
          }
        />
      ),
      dataIndex: 'max_participants',
      key: 'max_participants',
      width: 150,
      render: (value: string, row: TTrainingCourse) => (
        <Text
          className={`${
            row.archived_at && 'opacity-40'
          } font-medium text-gray-700 dark:text-gray-600`}
        >
          {value}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.participantCount')}
          sortable={false}
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'students'
          }
        />
      ),
      dataIndex: 'participants',
      key: 'participants',
      width: 150,
      render: (_: string, row: TTrainingCourse) => (
        <Text
          className={`${
            row.archived_at && 'opacity-40'
          } font-medium text-gray-700 dark:text-gray-600`}
        >
          {row.students?.length}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('table.columns.classes')} />,
      dataIndex: 'classes',
      key: 'classes',
      width: 200,
      render: (_: Date, row: TTrainingCourse) => {
        const options = getSelectOptions(row.classes, 'name', 'id');
        return (
          <Select
            options={options}
            name="Ausb. Klassen"
            onChange={() => null}
            value={options[0]?.value}
            aria-label="Ausb. Klassen"
            className={`dark:opacity-80 ${
              row.archived_at && 'opacity-40'
            } w-[150px]`}
            placeholder={
              !options.length
                ? t('table.columns.notAssignedYet')
                : options[0].label
            }
            isReadOnly
          />
        );
      },
    },

    {
      title: <HeaderCell title={t('table.columns.students')} />,
      dataIndex: 'students',
      key: 'students',
      width: 300,
      render: (_: Date, row: TTrainingCourse) => {
        const options = row.students.map((x) => ({
          name: `${x.first_name} ${x.last_name}`,
          label: `${x.first_name} ${x.last_name}`,
          value: x.id,
          email: x.email,
          url: x.image?.url,
        }));
        return (
          <Select
            options={options}
            name="Fahrschüler"
            onChange={() => null}
            value={options[0]?.value}
            aria-label="Fahrschüler"
            className={`dark:opacity-80 ${
              row.archived_at && 'opacity-40'
            } w-[250px]`}
            placeholder={
              !options.length
                ? t('table.columns.notAssignedYet')
                : options[0].label
            }
            userSelect
            isReadOnly
          />
        );
      },
    },
    {
      title: <HeaderCell title={t('status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 180,
      render: (value: string, row: TTrainingCourse) => {
        const protection = getCourseProtectionStatus(row);
        const lockReason = protection.lockReasonKey
          ? t(protection.lockReasonKey as any)
          : undefined;
        return getStatusBadge(
          value,
          protection.isLocked && !protection.canDelete,
          lockReason,
          t
        );
      },
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      width: 120,
      fixed: 'right',
      render: (_: string, row: TTrainingCourse) => {
        const protection = getCourseProtectionStatus(row);

        // Build list of disabled action keys
        const disabledKeys: string[] = [];

        // Delete: disabled if has signed attendances, completed, or has progress
        if (!protection.canDelete) {
          disabledKeys.push(t('delete'));
        }

        return (
          <div className="flex items-center justify-end gap-3 pe-3">
            <Tooltip
              size="sm"
              content={() => t('table.columns.courseDetails')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onCourseInfo(row.lessons, row)}
                tag="span"
                size="sm"
                variant="outline"
                className="hover:!border-primary hover:text-primary"
              >
                <PiInfo className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
            <DropdownMenuComponent
              disabledKeys={disabledKeys}
              button={
                <Tooltip
                  size="sm"
                  content={() => t('table.columns.actions')}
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
                  title: t('table.columns.actions'),
                  dropdownItems: [
                    {
                      title: t('table.columns.viewDetails'),
                      description: t('table.columns.viewDetailsDescription'),
                      startContent: (
                        <PiEye className={cn(iconClasses, 'h-6 w-6')} />
                      ),
                      onClick: () => props.onViewDetails(row),
                      color: 'primary' as const,
                    },
                    {
                      title: t('table.columns.viewHistory'),
                      description: t('table.columns.viewHistoryDesc'),
                      startContent: (
                        <MdHistory className={cn(iconClasses, 'h-6 w-6')} />
                      ),
                      onClick: () => props.onViewHistory(row),
                      color: 'primary' as const,
                    },
                    ...(protection.canAddLesson && row.status !== 'ARCHIVED'
                      ? [
                          {
                            title: t('table.columns.addLesson'),
                            description: t(
                              'table.columns.addLessonDescription'
                            ),
                            startContent: (
                              <PiPlus className={cn(iconClasses, 'h-6 w-6')} />
                            ),
                            onClick: () => props.onAddLesson(row),
                            color: 'primary' as const,
                          },
                        ]
                      : []),
                    ...(protection.canEdit && row.status !== 'ARCHIVED'
                      ? [
                          {
                            title: t('table.columns.editCourse'),
                            description: t(
                              'table.columns.editCourseDescription'
                            ),
                            startContent: (
                              <PencilIcon
                                className={cn(iconClasses, 'h-6 w-6')}
                              />
                            ),
                            onClick: () => props.onUpdate(row),
                            color: 'primary' as const,
                          },
                        ]
                      : []),
                    {
                      onClick: () =>
                        !row.archived_at
                          ? onArchiveItem(row.id)
                          : onRestoreItem(row.id),
                      color: 'warning' as const,
                      title: !row.archived_at ? t('archive') : t('restore'),
                      description: !row.archived_at
                        ? t('table.columns.archiveCourse')
                        : t('table.columns.restoreCourse'),
                      startContent: !row.archived_at ? (
                        <IoArchiveOutline
                          className={cn(iconClasses, 'text-warning')}
                        />
                      ) : (
                        <MdSettingsBackupRestore
                          className={cn(iconClasses, 'h-6 w-6')}
                        />
                      ),
                    },
                  ],
                },
                {
                  title: t('table.columns.dangerZone'),
                  dropdownItems: [
                    {
                      title: t('delete'),
                      description:
                        !protection.canDelete && protection.lockReasonKey
                          ? t(protection.lockReasonKey as any)
                          : t('table.columns.deleteCourse'),
                      startContent: (
                        <TrashIcon
                          className={cn(iconClasses, 'h-6 w-6 text-danger')}
                        />
                      ),
                      onClick: () =>
                        protection.canDelete && onDeleteItem(row.id),
                      className: 'text-danger',
                      color: 'danger' as const,
                    },
                  ],
                },
              ]}
            />
          </div>
        );
      },
    },
  ];
};
