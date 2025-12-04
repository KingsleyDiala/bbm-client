'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import DateCell from '@/components/ui/date-cell';
import Select from '@/components/ui/select-dropdown';
import DropdownMenuComponent from '@/components/ui/dropdown-menu';
import { HiDotsVertical } from 'react-icons/hi';
import { IoArchiveOutline } from 'react-icons/io5';
import { MdOutlineCancel, MdSettingsBackupRestore } from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { cn } from '@/lib/utils';
import CreateUpdateLessonDrawer from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/create-edit';
import { PiEye } from 'react-icons/pi';
import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/lesson';
import { CommonTranslationFn } from '@/types/i18n';

function getStatusBadge(status: string) {
  switch (status) {
    case LessonStatus.GEPLANT:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case LessonStatus.VERSCHOBEN:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case LessonStatus.ABGESCHLOSSEN:
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case LessonStatus.ABGESAGT:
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

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (props: { course_id: string; lesson_id: string }) => void;
  onArchiveItem: (props: { course_id: string; lesson_id: string }) => void;
  onRestoreItem: (props: { course_id: string; lesson_id: string }) => void;
  onCancelItem: (props: { course_id: string; lesson_id: string }) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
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
  onCancelItem,
  t,
}: Columns) => {
  return [
    {
      title: (
        <div className="ps-2">
          <Checkbox
            title={t('table.columns.selectAll')}
            onChange={handleSelectAll}
            checked={checkedItems.length === data.length}
            className="cursor-pointer"
          />
        </div>
      ),
      dataIndex: 'checked',
      key: 'checked',
      width: 60,
      render: (_: any, row: TLesson) => (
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
      width: 150,
      render: (value: string, row: TLesson) =>
        getStatusBadge(row.archived_at ? 'ARCHIVIERT' : value),
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      width: 120,
      render: (_: string, row: TLesson) => {
        return (
          <div className="flex items-center justify-end gap-1 pe-3">
            {!row.archived_at ? (
              <CreateUpdateLessonDrawer
                course={row.training_course}
                lesson={row}
                buttonIcon={
                  <ActionIcon
                    tag="span"
                    size="sm"
                    variant="outline"
                    className="cursor-pointer hover:!border-primary hover:text-primary"
                  >
                    <PiEye className="h-4 w-4" />
                  </ActionIcon>
                }
              />
            ) : (
              <ActionIcon
                tag="span"
                size="sm"
                disabled
                variant="outline"
                className="mr-4 cursor-pointer hover:!border-primary hover:text-primary"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            )}

            <DropdownMenuComponent
              disabledKeys={
                row.status === 'ABGESAGT'
                  ? [t('table.columns.cancelLesson')]
                  : []
              }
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
                    {
                      onClick: () =>
                        onCancelItem({
                          course_id: row.training_course_id,
                          lesson_id: row.id,
                        }),
                      title: t('table.columns.cancelLesson'),
                      description: t('table.columns.cancelLessonDescription'),
                      startContent: (
                        <MdOutlineCancel className={cn(iconClasses)} />
                      ),
                      color: 'primary',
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
                      description: t('table.columns.deleteLesson'),
                      startContent: (
                        <DeleteIcon
                          className={cn(iconClasses, 'text-danger')}
                        />
                      ),
                      onClick: () =>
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
