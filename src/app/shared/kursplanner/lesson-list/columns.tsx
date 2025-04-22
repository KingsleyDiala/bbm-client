'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import DateCell from '@/components/ui/date-cell';
import { LessonStatus, TLesson } from '@/data/api/helper/fahrschule/course';
import Select from '@/components/ui/select-dropdown';
import DropdownMenuComponent from '@/components/ui/dropdown-menu';
import { HiDotsVertical } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { IoArchiveOutline } from 'react-icons/io5';
import { MdSettingsBackupRestore } from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { cn } from '@/lib/utils';
import CreateUpdateLessonDrawer from '@/app/(dashboard)/fs-manager/kursplanner/[[...id]]/lesson/create-edit';

function getStatusBadge(status: string) {
  switch (status) {
    case LessonStatus.GEPLANT || LessonStatus.VERSCHOBEN:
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
  onDeleteItem: (id: string) => void;
  onArchiveItem: (id: string) => void;
  onRestoreItem: (id: string) => void;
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
  onArchiveItem,
  onRestoreItem,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Alle wählen'}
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
    title: <HeaderCell title="Lektion" />,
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
        <Select
          options={options}
          name="Ausb. Klassen"
          onChange={() => null}
          value={options[0]?.value}
          aria-label="Ausb. Klassen"
          className={`dark:opacity-80 ${
            row.archived_at && 'opacity-40'
          } w-full`}
          placeholder={
            !options.length ? 'Noch nicht zugeordnet' : options[0].name
          }
          isReadOnly
        />
      );
    },
  },

  {
    title: (
      <HeaderCell
        title="Beginn"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'start'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('start'),
    dataIndex: 'start',
    key: 'start',
    width: 150,
    render: (value: Date, row: TLesson) => (
      <div className={`${row.archived_at && 'opacity-40'}`}>
        <DateCell date={value} />
      </div>
    ),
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
    width: 150,
    render: (value: Date, row: TLesson) => (
      <div className={`${row.archived_at && 'opacity-40'}`}>
        <DateCell date={value} />
      </div>
    ),
  },

  {
    title: <HeaderCell title="Fahrschüler" />,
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
        <Select
          options={options}
          name="Fahrschüler"
          onChange={() => null}
          value={options[0]?.value}
          aria-label="Fahrschüler"
          className={`dark:opacity-80 ${
            row.archived_at && 'opacity-40'
          } w-[90%]`}
          placeholder={
            !options.length ? 'Noch nicht zugeordnet' : options[0].label
          }
          userSelect
          isReadOnly
        />
      );
    },
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 150,
    render: (value: string) => getStatusBadge(value),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    fixed: 'right',
    width: 120,
    render: (_: string, row: TLesson) => {
      return (
        <div className="flex items-center justify-end pe-3">
          {!row.archived_at && (
            <CreateUpdateLessonDrawer
              course={row.training_course}
              lesson={row}
              buttonIcon={
                <ActionIcon
                  tag="span"
                  size="sm"
                  variant="outline"
                  className="hover:!border-gray-900 hover:text-gray-700"
                >
                  <PencilIcon className="h-4 w-4" />
                </ActionIcon>
              }
            />
          )}

          <DropdownMenuComponent
            button={
              <Tooltip
                size="sm"
                content={() => 'Aktionen'}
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
                title: 'Aktionen',
                dropdownItems: [
                  {
                    title: 'Bearbeiten',
                    description: 'Schülerinformationen aktualisieren',
                    startContent: <LuPencil className={cn(iconClasses)} />,
                    color: 'primary',
                  },
                ],
              },
              {
                title: 'Gefahrenzone',
                dropdownItems: [
                  {
                    onClick: () =>
                      !row.archived_at
                        ? onArchiveItem(row.id)
                        : onRestoreItem(row.id),
                    color: 'warning',
                    title: !row.archived_at
                      ? 'Archivieren'
                      : 'Wiederherstellen',
                    description: !row.archived_at
                      ? 'Diesen Schüler archivieren'
                      : 'Diesen Schüler wiederherstellen',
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
                    title: 'Löschen',
                    description: 'Diesen Schüler dauerhaft löschen.',
                    startContent: (
                      <DeleteIcon className={cn(iconClasses, 'text-danger')} />
                    ),
                    onClick: () => onDeleteItem(row.id),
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
