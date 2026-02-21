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
import { DrivingTestPlanStatus } from '@/app/(dashboard)/fs-manager/exam-planner/[[...id]]/form-default-values';
import Select from '@/components/ui/select-dropdown';
import { getSelectOptions } from '@/utils/format-select-options';
import TrashIcon from '@/components/icons/trash';
import { MdSettingsBackupRestore } from 'react-icons/md';

/**
 * Normalize German/English status values to a canonical key for badge rendering
 */
function normalizeStatusKey(status: string): string {
  const lower = status?.toLowerCase();
  const statusKeyMap: Record<string, string> = {
    // English values
    scheduled: 'scheduled',
    completed: 'completed',
    cancelled: 'cancelled',
    postponed: 'postponed',
    archived: 'archived',
    // German values from DrivingTestPlanStatus enum
    geplant: 'scheduled',
    abgeschlossen: 'completed',
    abgesagt: 'cancelled',
    aufgeschoben: 'postponed',
    archiviert: 'archived',
  };
  return statusKeyMap[lower] || 'scheduled';
}

export function getStatusBadge(
  status: string,
  t?: (key: string, values?: Record<string, string | number>) => string
) {
  const key = normalizeStatusKey(status);
  const displayLabel = t ? t(`testStatus.${key}`) : status;

  switch (key) {
    case 'postponed':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {displayLabel}
          </Text>
        </div>
      );
    case 'archived':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">
            {displayLabel}
          </Text>
        </div>
      );
    case 'completed':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'cancelled':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'scheduled':
    default:
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {displayLabel}
          </Text>
        </div>
      );
  }
}

/**
 * Check if the exam type is theory (handles both German and English values)
 */
function isTheoryExam(type: string): boolean {
  const lower = type?.toLowerCase();
  return lower === 'theory' || lower === 'theorie';
}

/**
 * Get localized exam type label
 */
function getExamTypeLabel(
  type: string,
  t?: (key: string, values?: Record<string, string | number>) => string
): string {
  if (!t) return type;
  const lower = type?.toLowerCase();
  if (lower === 'theory' || lower === 'theorie') {
    return t('examPlannerTable.examTypes.theory');
  }
  if (lower === 'practical' || lower === 'praxis') {
    return t('examPlannerTable.examTypes.practical');
  }
  return type;
}

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem?: (id: string) => void;
  onArchiveItem?: (id: string) => void;
  onRestoreItem?: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onUpdate?: (benefactor: TTestPlan) => void;
  t?: (key: string, values?: Record<string, string | number>) => string;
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
          label={t?.('examPlannerTable.columns.selectAll') ?? 'Select all'}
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
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.testCenter') ?? 'Test Center'}
      />
    ),
    dataIndex: 'test_center',
    key: 'test_center',
    width: 420,
    render: (_: any, row: any) => (
      <AvatarCard
        className={`${row.archived_at && 'opacity-50'}`}
        src={
          isTheoryExam(row?.type) ? (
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
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.date') ?? 'Date'}
        sortable
      />
    ),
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
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.examType') ?? 'Exam Type'}
      />
    ),
    dataIndex: 'type',
    key: 'type',
    width: 170,
    render: (value: string, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {getExamTypeLabel(value, t)}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.class') ?? 'Class'}
      />
    ),
    dataIndex: 'class',
    key: 'class',
    width: 170,
    render: (_: string, row: TTestPlan) => {
      const options = getSelectOptions(row.classes, 'name', 'id');
      return (
        <Select
          options={options}
          name={t?.('examPlannerTable.columns.class') ?? 'Class'}
          onChange={() => null}
          value={options[0]?.value}
          aria-label={t?.('examPlannerTable.columns.class') ?? 'Class'}
          className={`opacity-80 ${row.archived_at && 'opacity-40'} w-[150px]`}
          placeholder={
            !options.length
              ? t?.('examPlannerTable.classPlaceholder') ?? 'Not assigned yet'
              : options[0].label
          }
          isReadOnly
        />
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.seats') ?? 'Seats'}
      />
    ),
    dataIndex: 'seats_available',
    key: 'seats_available',
    width: 100,
    render: (value: number, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {value}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.booked') ?? 'Booked'}
      />
    ),
    dataIndex: 'seats_booked',
    key: 'seats_booked',
    width: 100,
    render: (value: string, row: TTestPlan) => (
      <Text
        className={`font-medium text-gray-1000 ${
          row.archived_at && 'opacity-50'
        }`}
      >
        {value}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t?.('examPlannerTable.columns.status') ?? 'Status'}
        sortable
      />
    ),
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
        {!row.archived_at && props.onUpdate && (
          <Tooltip
            size="sm"
            content={() =>
              t?.('examPlannerTable.actions.edit') ?? 'Edit exam'
            }
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => props.onUpdate?.(row)}
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
            >
              <PencilIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
        {(onArchiveItem || onRestoreItem) && (
          <Tooltip
            size="sm"
            content={() =>
              !row.archived_at
                ? t?.('examPlannerTable.actions.archive') ?? 'Archive exam'
                : t?.('examPlannerTable.actions.restore') ?? 'Restore exam'
            }
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={
                !row.archived_at
                  ? () => onArchiveItem?.(row.id)
                  : () => onRestoreItem?.(row.id)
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
        )}

        {onDeleteItem && (
          <Tooltip
            size="sm"
            content={() =>
              t?.('examPlannerTable.actions.delete') ?? 'Delete exam'
            }
            placement="top"
            color="invert"
          >
            <ActionIcon
              onClick={() => onDeleteItem?.(row.id)}
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
            >
              <TrashIcon className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        )}
      </div>
    ),
  },
];
