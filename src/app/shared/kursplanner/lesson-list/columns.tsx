'use client';

import Link from 'next/link';
import { routes } from '@/config/routes';
import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import ActionPopover from '@/app/shared/delete-popover';
import { MdOutlineClass } from 'react-icons/md';
import { TLesson } from '@/data/api/helper/fahrschule/course';
import Select from '@/components/ui/select-dropdown';

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'demnächst':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'abgeschlossen':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'abgesagt':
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
    dataIndex: 'chapter',
    key: 'chapter',
    width: 400,

    render: (_: string, row: TLesson) => (
      <AvatarCard
        className={`${row.archived_at && 'opacity-40'}`}
        src={<MdOutlineClass className="h-8 w-8" />}
        name={row.chapter.name}
        description={row.chapter.description ?? ''}
      />
    ),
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
    width: 200,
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
    width: 200,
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
    width: 280,
    render: (_: Date, row: TLesson) => {
      const options = row.attendances.map((x) => ({
        name: `${x.student.first_name} ${x.student.last_name}`,
        label: `${x.student.first_name} ${x.student.last_name}`,
        value: x.id,
        email: x.student.email,
        url: x.student.image?.url,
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
    width: 190,
    render: (_: string, row: TLesson) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {row.status !== 'Archiviert' && (
          <Tooltip
            size="sm"
            content={() => 'Kurs bearbeiten'}
            placement="top"
            color="invert"
          >
            <Link href={routes.fsManager.kursplanner.update(row.id)}>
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
        )}
        <ActionPopover
          variant="info"
          title={`Kurs Info`}
          description={`${row.description || 'Keine Kursbeschreibung.'}.`}
          onClick={() => null}
        />
        <ActionPopover
          variant={row.status === 'Archiviert' ? 'restore' : 'archive'}
          title={
            row.status === 'Archiviert'
              ? `Kurs wiederherstellen`
              : `Kurs archivieren`
          }
          description={
            row.status === 'Archiviert'
              ? `Dieser Kurs ${row.id} wird wiederhergestellt.`
              : `Dieser Kurs ${row.id} wird archiviert.`
          }
          onClick={
            row.status === 'Archiviert'
              ? () => onRestoreItem(row.id)
              : () => onArchiveItem(row.id)
          }
        />
        <ActionPopover
          title={`Kurs löschen`}
          description={`Dieser Kurs ${row.id} wird gelöscht. Bitte Bitte mit Vorsicht vorgehen.`}
          onClick={() => onDeleteItem(row.id)}
        />
      </div>
    ),
  },
];
