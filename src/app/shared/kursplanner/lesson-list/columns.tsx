'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import DateCell from '@/components/ui/date-cell';
import Select from '@/components/ui/select-dropdown';
import DropdownMenuComponent from '@/components/ui/dropdown-menu';
import { HiDotsVertical } from 'react-icons/hi';
import { IoArchiveOutline } from 'react-icons/io5';
import {
  MdOutlineCancel,
  MdSettingsBackupRestore,
  MdCheckCircleOutline,
  MdOutlineUndo,
  MdHistory,
  MdLock,
} from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { cn } from '@/lib/utils';
import { useOpenLessonModal } from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/create-edit/open-lesson-modal';
import { PiEye } from 'react-icons/pi';
import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { CommonTranslationFn } from '@/types/i18n';
import {
  translateLessonStatus,
  getLessonStatusColor,
  getLessonStatusTextColor,
  canMarkAsCompleted,
  canMarkAsIncomplete,
  getToggleCompletionStatus,
} from '@/utils/translate-lesson-status';
import { getLessonProtectionStatus } from '@/utils/lesson-protection';

interface StatusBadgeProps {
  status: LessonStatus | string;
  locale?: 'de' | 'en';
  isLocked?: boolean;
  lockReason?: string;
}

function StatusBadge({
  status,
  locale = 'en',
  isLocked,
  lockReason,
}: StatusBadgeProps) {
  const displayStatus = translateLessonStatus(status as LessonStatus, locale);
  const badgeColor = getLessonStatusColor(status as LessonStatus);
  const textColor = getLessonStatusTextColor(status as LessonStatus);

  const badge = (
    <div className="flex items-center gap-1">
      {isLocked && <MdLock className="h-4 w-4 text-amber-500" />}
      <Badge color={badgeColor} renderAsDot />
      <Text className={cn('ms-1 font-medium', textColor)}>{displayStatus}</Text>
    </div>
  );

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

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

const EditLessonButton: React.FC<{ row: TLesson }> = ({ row }) => {
  const openLessonModal = useOpenLessonModal();

  return (
    <ActionIcon
      tag="span"
      size="sm"
      variant="outline"
      className="cursor-pointer hover:!border-primary hover:text-primary"
      onClick={() =>
        openLessonModal({
          course: row.training_course,
          lesson: row,
        })
      }
    >
      <PiEye className="h-4 w-4" />
    </ActionIcon>
  );
};

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (props: { course_id: string; lesson_id: string }) => void;
  onArchiveItem: (props: { course_id: string; lesson_id: string }) => void;
  onRestoreItem: (props: { course_id: string; lesson_id: string }) => void;
  onCancelItem: (props: { course_id: string; lesson_id: string }) => void;
  onViewHistory: (lesson: TLesson) => void;
  onToggleCompletion: (props: {
    course_id: string;
    lesson_id: string;
    newStatus: LessonStatus;
  }) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t: CommonTranslationFn;
  locale?: 'de' | 'en';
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
  onCancelItem,
  onViewHistory,
  onToggleCompletion,
  t,
  locale = 'en',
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
      render: (_: any, row: TLesson) => (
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
      title: <HeaderCell title={t('table.columns.lesson')} />,
      dataIndex: 'chapters',
      key: 'chapters',
      width: 350,

      render: (_: string, row: TLesson) => {
        const options = row.chapters.map((chapter) => ({
          name: `${chapter.name}`,
          id: chapter.id,
          description: `${chapter.description}`,
          avatar: '',
          key: chapter.id,
          value: chapter.id,
        }));
        return (
          <div className={cn(row.archived_at && 'opacity-40')}>
            <Select
              options={options}
              name="Ausb. Klassen"
              onChange={() => null}
              value={options[0]?.value}
              aria-label="Ausb. Klassen"
              className={`w-full dark:opacity-80`}
              isDisabled={!!row.archived_at}
              placeholder={
                !options.length ? 'Noch nicht zugeordnet' : options[0].name
              }
              isReadOnly
            />
          </div>
        );
      },
    },

    {
      title: (
        <HeaderCell
          title={t('table.columns.start')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'start'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('start'),
      dataIndex: 'start',
      key: 'start',
      width: 180,
      render: (value: Date, row: TLesson) => (
        <div className={`${row.archived_at && 'opacity-40'}`}>
          <DateCell date={value} />
        </div>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.columns.end')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'end'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('end'),
      dataIndex: 'end',
      key: 'end',
      width: 180,
      render: (value: Date, row: TLesson) => (
        <div className={`${row.archived_at && 'opacity-40'}`}>
          <DateCell date={value} />
        </div>
      ),
    },

    {
      title: <HeaderCell title={t('table.columns.participants')} />,
      dataIndex: 'students',
      key: 'students',
      width: 350,
      render: (_: Date, row: TLesson) => {
        const options = row.students.map((x) => ({
          name: `${x.first_name} ${x.last_name}`,
          label: `${x.first_name} ${x.last_name}`,
          value: x.id,
          email: x.email,
          url: x.image?.url,
        }));
        return (
          <div
            className={cn('dark:opacity-80', row.archived_at && '!opacity-40')}
          >
            <Select
              options={options}
              name="Teilnehmer"
              onChange={() => null}
              value={options[0]?.value}
              aria-label="Teilnehmer"
              className={`w-[90%]`}
              placeholder={
                !options.length
                  ? t('table.columns.notAssignedYet')
                  : options[0].label
              }
              isDisabled={!!row.archived_at}
              userSelect
              isReadOnly
            />
          </div>
        );
      },
    },
    {
      title: <HeaderCell title={t('status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 180,
      render: (value: string, row: TLesson) => {
        const status = row.archived_at ? LessonStatus.ARCHIVED : value;
        const protection = getLessonProtectionStatus(row);
        const lockReason = protection.lockReasonKey
          ? t(protection.lockReasonKey as any)
          : undefined;

        return (
          <StatusBadge
            status={status as LessonStatus}
            locale={locale}
            isLocked={protection.hasSignatures}
            lockReason={lockReason}
          />
        );
      },
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      width: 120,
      render: (_: string, row: TLesson) => {
        const protection = getLessonProtectionStatus(row);
        const newStatus = getToggleCompletionStatus(row.status);

        // Build list of disabled action keys
        const disabledKeys: string[] = [];

        // Cancel: disabled if lesson is cancelled, completed, archived, or has signatures
        if (!protection.canCancel) {
          disabledKeys.push(t('table.columns.cancelLesson'));
        }

        // Mark as completed: disabled if not allowed by protection
        if (!protection.canMarkAsComplete) {
          disabledKeys.push(t('table.columns.markAsCompleted'));
        }

        // Mark as incomplete: disabled if not allowed by protection
        if (!protection.canMarkAsIncomplete) {
          disabledKeys.push(t('table.columns.markAsIncomplete'));
        }

        // Delete: disabled if has signatures, completed, cancelled, or archived
        if (!protection.canDelete) {
          disabledKeys.push(t('delete'));
        }

        return (
          <div className="flex items-center justify-end gap-1 pe-3">
            <EditLessonButton row={row} />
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
                    className=" hover:!border-primary hover:text-primary"
                  >
                    <HiDotsVertical className="h-4 w-4 opacity-60" />
                  </ActionIcon>
                </Tooltip>
              }
              section={[
                {
                  title: t('table.columns.actions'),
                  dropdownItems: [
                    // Mark as Completed option
                    ...(canMarkAsCompleted(row.status)
                      ? [
                          {
                            onClick: () =>
                              newStatus &&
                              protection.canMarkAsComplete &&
                              onToggleCompletion({
                                course_id: row.training_course_id,
                                lesson_id: row.id,
                                newStatus,
                              }),
                            title: t('table.columns.markAsCompleted'),
                            description:
                              !protection.canMarkAsComplete &&
                              protection.lockReasonKey
                                ? t(protection.lockReasonKey as any)
                                : t('table.columns.markAsCompletedDescription'),
                            startContent: (
                              <MdCheckCircleOutline
                                className={cn(iconClasses, 'text-green-500')}
                              />
                            ),
                            color: 'success' as const,
                          },
                        ]
                      : canMarkAsIncomplete(row.status)
                      ? [
                          {
                            onClick: () =>
                              newStatus &&
                              protection.canMarkAsIncomplete &&
                              onToggleCompletion({
                                course_id: row.training_course_id,
                                lesson_id: row.id,
                                newStatus,
                              }),
                            title: t('table.columns.markAsIncomplete'),
                            description:
                              !protection.canMarkAsIncomplete &&
                              protection.lockReasonKey
                                ? t(protection.lockReasonKey as any)
                                : t(
                                    'table.columns.markAsIncompleteDescription'
                                  ),
                            startContent: (
                              <MdOutlineUndo className={cn(iconClasses)} />
                            ),
                            color: 'warning' as const,
                          },
                        ]
                      : []),
                    {
                      onClick: () =>
                        protection.canCancel &&
                        onCancelItem({
                          course_id: row.training_course_id,
                          lesson_id: row.id,
                        }),
                      title: t('table.columns.cancelLesson'),
                      description:
                        !protection.canCancel && protection.lockReasonKey
                          ? t(protection.lockReasonKey as any)
                          : t('table.columns.cancelLessonDescription'),
                      startContent: (
                        <MdOutlineCancel className={cn(iconClasses)} />
                      ),
                      color: 'primary',
                    },
                    {
                      onClick: () => onViewHistory(row),
                      title: t('table.columns.viewHistory'),
                      description: t('table.columns.viewHistoryDesc'),
                      startContent: <MdHistory className={cn(iconClasses)} />,
                      color: 'default',
                    },
                  ],
                },
                {
                  title: t('table.columns.dangerZone'),
                  dropdownItems: [
                    {
                      onClick: () =>
                        !row.archived_at
                          ? onArchiveItem({
                              course_id: row.training_course_id,
                              lesson_id: row.id,
                            })
                          : onRestoreItem({
                              course_id: row.training_course_id,
                              lesson_id: row.id,
                            }),
                      color: 'warning',
                      title: !row.archived_at ? t('archive') : t('restore'),
                      description: !row.archived_at
                        ? t('table.columns.archiveLesson')
                        : t('table.columns.restoreLesson'),
                      startContent: !row.archived_at ? (
                        <IoArchiveOutline
                          className={cn(iconClasses, 'text-warning')}
                        />
                      ) : (
                        <MdSettingsBackupRestore className={cn(iconClasses)} />
                      ),
                      className: 'text-warning',
                    },
                    {
                      title: t('delete'),
                      description:
                        !protection.canDelete && protection.lockReasonKey
                          ? t(protection.lockReasonKey as any)
                          : t('table.columns.deleteLesson'),
                      startContent: (
                        <DeleteIcon
                          className={cn(iconClasses, 'text-danger')}
                        />
                      ),
                      onClick: () =>
                        protection.canDelete &&
                        onDeleteItem({
                          course_id: row.training_course_id,
                          lesson_id: row.id,
                        }),
                      className: 'text-danger',
                      color: 'danger',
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
