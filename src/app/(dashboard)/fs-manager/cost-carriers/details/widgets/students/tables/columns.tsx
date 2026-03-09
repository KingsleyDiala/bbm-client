'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { TStudent } from 'store/fs-manager/types';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import { ActionIcon, Tooltip } from 'rizzui';
import { IoEyeOutline } from 'react-icons/io5';
import type { CommonKeys } from '@/types/i18n';
import { translateGender } from '@/utils/translate-gender';

/**
 * Map raw DB student status values to translation key suffix
 */
function getStatusTranslationKey(status: string): string | null {
  const lower = status.toLowerCase().trim();
  switch (lower) {
    case 'aktiv':
    case 'active':
      return 'active';
    case 'ausstehend':
    case 'pending':
      return 'pending';
    case 'inaktiv':
    case 'inactive':
      return 'inactive';
    case 'abgebrochen':
    case 'quit':
      return 'quit';
    case 'abgeschlossen':
    case 'completed':
      return 'completed';
    case 'gesperrt':
    case 'suspended':
      return 'suspended';
    case 'archiviert':
    case 'archived':
      return 'archived';
    case 'cancelled':
      return 'inactive';
    default:
      return null;
  }
}

function getStatusBadge(
  status: string,
  t: (key: string, values?: Record<string, string | number>) => string
) {
  const key = getStatusTranslationKey(status);
  const displayLabel = key ? t(`studentStatus.${key}`) : status;
  const lower = status.toLowerCase().trim();

  switch (lower) {
    case 'ausstehend':
    case 'pending':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'aktiv':
    case 'active':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'cancelled':
    case 'inaktiv':
    case 'inactive':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{displayLabel}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{displayLabel}</Text>
        </div>
      );
  }
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  onViewStudent: (student: TStudent) => void;
  t: (key: CommonKeys, values?: Record<string, string | number>) => string;
};

export const getColumns = (props: Columns) => [
  {
    title: <HeaderCell title={props.t('table.columns.id')} />,
    dataIndex: 'id',
    key: 'id',
    width: 120,
    render: (id: string) => `#${id}`,
    hidden: true,
  },
  {
    title: (
      <HeaderCell
        sortable
        ascending={
          props.sortConfig?.direction === 'asc' &&
          props.sortConfig?.key === 'first_name'
        }
        title={props.t('entities.student')}
      />
    ),
    dataIndex: 'student',
    key: 'student',
    width: 270,
    onHeaderCell: () => props.onHeaderCellClick('first_name'),
    render: (_: string, row: TStudent) => (
      <AvatarCard
        src={row.image?.url ?? ''}
        name={row.first_name + ' ' + row.last_name}
        description={`${row.email}`}
        badge={
          new Date(row.created_at) >
            new Date(Date.now() - 120 * 60 * 60 * 1000) && (
            <Badge
              color="danger"
              variant="flat"
              size="sm"
              className="border border-red bg-opacity-50 px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider"
            >
              {props.t('table.columns.new')}
            </Badge>
          )
        }
      />
    ),
  },
  {
    title: <HeaderCell title={props.t('forms.labels.gender')} />,
    dataIndex: 'gender',
    key: 'gender',
    width: 100,
    render: (value: string | null | undefined) => {
      return (
        <Text className="font-medium text-gray-700">{translateGender(value, props.t)}</Text>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={props.t('forms.labels.birthDate')}
        sortable
        ascending={
          props.sortConfig?.direction === 'asc' &&
          props.sortConfig?.key === 'birthday'
        }
      />
    ),
    onHeaderCell: () => props.onHeaderCellClick('birthday'),
    dataIndex: 'birthday',
    key: 'birthday',
    width: 150,
    render: (value: Date) => <DateCell hideTime date={value} />,
  },
  {
    title: <HeaderCell title={props.t('forms.labels.language')} />,
    dataIndex: 'languages',
    key: 'languages',
    width: 120,
    render: (value: string[]) => {
      return (
        <Text className="font-medium text-gray-700">
          {value?.length ? value.join(', ') : '-'}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title={props.t('forms.labels.telephone')} />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: any) => {
      return (
        <Text className="font-medium text-gray-800">+{value}</Text>
      );
    },
  },
  {
    title: <HeaderCell title={props.t('forms.labels.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 80,
    render: (value: string) =>
      getStatusBadge(value, props.t as (key: string, values?: Record<string, string | number>) => string),
  },
  {
    // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
    title: (
      <HeaderCell title={props.t('table.columns.actions')} className="opacity-0" />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 50,
    render: (_: string, row: TStudent) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => props.t('operations.view')}
          placement="top"
          color="invert"
          className="z-50"
        >
          <ActionIcon
            tag="span"
            size="sm"
            variant="outline"
            className="hover:text-gray-700"
            onClick={() => props.onViewStudent(row)}
          >
            <IoEyeOutline className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
      </div>
    ),
  },
];
