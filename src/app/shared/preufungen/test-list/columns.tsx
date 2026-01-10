'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import AvatarCard from '@/components/ui/avatar-card';
import { PiArchiveBoxLight, PiExamLight } from 'react-icons/pi';
import { TbRoad } from 'react-icons/tb';
import { TTestPlan } from 'store/fs-manager/test-store';
import { DrivingTestPlanStatus } from '@/app/(dashboard)/fs-manager/pruefungsplaner/[[...id]]/form-default-values';
import Select from '@/components/ui/select-dropdown';
import { getSelectOptions } from '@/utils/format-select-options';
import TrashIcon from '@/components/icons/trash';
import { MdSettingsBackupRestore } from 'react-icons/md';

export function getStatusBadge(status: string, t?: any) {
  const statusUpper = status?.toUpperCase();
  const getTranslation = (key: string) => (t ? t(`testStatus.${key}`) : status);

  switch (statusUpper) {
    case 'POSTPONED':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {getTranslation('postponed')}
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
    case 'COMPLETED':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {getTranslation('completed')}
          </Text>
        </div>
      );
    case 'CANCELLED':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {getTranslation('cancelled')}
          </Text>
        </div>
      );
    case 'SCHEDULED':
    default:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {getTranslation('scheduled')}
          </Text>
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
  onUpdate: (benefactor: TTestPlan) => void;
  t?: any;
};

export const getColumns = ({
  data,
  checkedItems,
  onDeleteItem,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onHeaderCellClick,
  onRestoreItem,
  t,
  ...props
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label="Alle wählen"
          onChange={(_checked: boolean) => handleSelectAll()}
          checked={checkedItems.length === data.length}
          value={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 60,
    fixed: 'left',
    render: (_: any, row: any) => (
      <div className="inline-flex ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          onChange={() => onChecked && onChecked(row.id)}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Prüfungsort" />,
    dataIndex: 'test_center',
    key: 'test_center',
    width: 420,
    render: (_: any, row: any) => (
      <AvatarCard
        className={`${row.archived_at && 'opacity-50'}`}
        src={
          row?.type === 'Theorie' ? (
            <PiExamLight className="h-8 w-8" />
          ) : (
            <TbRoad className="h-8 w-8" />
          )
        }
        name={row?.test_center?.name}
        description={`${row?.test_center?.address} ${row?.test_center?.postcode} ${row?.test_center?.city}`}
      />
    ),
  },
  {
    title: <HeaderCell title="Datum" sortable />,
    onHeaderCell: () => onHeaderCellClick('date'),
    dataIndex: 'date',
    key: 'date',
    width: 120,

    render: (_: string, row: TTestPlan) => (
      <AvatarCard
        className={`${row.archived_at && 'opacity-50'}`}
        src={<></>}
        name={new Date(row.date).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
        description={new Date(row.date).toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
        })}
      />
    ),
  },
  {
    title: <HeaderCell title="Prüfungsart" />,
    dataIndex: 'type',
    key: 'type',
    width: 170,
    render: (value: string, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 dark:text-gray-600 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {`${value} Prüfung`}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Klasse" />,
    dataIndex: 'class',
    key: 'class',
    width: 170,
    render: (_: string, row: TTestPlan) => {
      const options = getSelectOptions(row.classes, 'name', 'id');
      return (
        <Select
          options={options}
          name="Ausb. Klassen"
          onChange={() => null}
          value={options[0]?.value}
          aria-label="Ausb. Klassen"
          className={`opacity-80 ${row.archived_at && 'opacity-40'} w-[150px]`}
          placeholder={
            !options.length ? 'Noch nicht zugeordnet' : options[0].label
          }
          isReadOnly
        />
      );
    },
  },
  {
    title: <HeaderCell title="Plätze" />,
    dataIndex: 'seats_available',
    key: 'seats_available',
    width: 100,
    render: (value: number, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 dark:text-gray-600 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Gebucht" />,
    dataIndex: 'seats_booked',
    key: 'seats_booked',
    width: 100,
    render: (value: string, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 dark:text-gray-600 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" sortable />,
    dataIndex: 'status',
    onHeaderCell: () => onHeaderCellClick('status'),
    key: 'status',
    width: 150,
    render: (value: string, row: TTestPlan) => (
      <div className={`${row.archived_at && 'opacity-50'}`}>
        {getStatusBadge(
          row.archived_at ? DrivingTestPlanStatus.Archived : value,
          t
        )}
      </div>
    ),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 140,
    fixed: 'right',
    render: (_: string, row: TTestPlan) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        {!row.archived_at && (
          <Tooltip
            size="sm"
            content={() => 'Prüfung bearbeiten'}
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => props.onUpdate(row)}
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
        <Tooltip
          size="sm"
          content={() =>
            !row.archived_at
              ? `Prüfung archivieren`
              : `Prüfung wiederherstellen`
          }
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={
              !row.archived_at
                ? () => onArchiveItem(row.id)
                : () => onRestoreItem(row.id)
            }
            tag="span"
            size="sm"
            variant="outline"
            className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
          >
            {row.archived_at ? (
              <MdSettingsBackupRestore className="h-4 w-4" />
            ) : (
              <PiArchiveBoxLight className="h-4 w-4" />
            )}
          </ActionIcon>
        </Tooltip>

        <Tooltip
          size="sm"
          content={() => `Prüfung löschen`}
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={() => onDeleteItem(row.id)}
            tag="span"
            size="sm"
            variant="outline"
            className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
          >
            <TrashIcon className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
      </div>
    ),
  },
];
