'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { TStudent } from 'store/fs-manager/types';
import AvatarCard from '@/components/ui/avatar-card';
import DateCell from '@/components/ui/date-cell';
import { ActionIcon, Tooltip } from 'rizzui';
import { IoEyeOutline } from 'react-icons/io5';
import { PiUserMinusBold } from 'react-icons/pi';
import { TableTranslationFn } from '@/types/i18n';
import { translateGender } from '@/utils/translate-gender';

function getStatusBadge(status: string, t: TableTranslationFn) {
  const getConfig = () => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
        return {
          color: 'success' as const,
          textClass: 'text-green-dark',
          label: t('studentStatus.active'),
        };
      case 'INACTIVE':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: t('studentStatus.inactive'),
        };
      case 'QUIT':
        return {
          color: 'danger' as const,
          textClass: 'text-red-dark',
          label: t('studentStatus.quit'),
        };
      case 'TRANSFERRED_OUT':
        return {
          color: 'warning' as const,
          textClass: 'text-orange-dark',
          label: t('studentStatus.transferredOut'),
        };
      case 'TRANSFERRED_IN':
        return {
          color: 'info' as const,
          textClass: 'text-blue-dark',
          label: t('studentStatus.transferredIn'),
        };
      case 'COMPLETED':
        return {
          color: 'success' as const,
          textClass: 'text-green-dark',
          label: t('studentStatus.completed'),
        };
      case 'SUSPENDED':
        return {
          color: 'danger' as const,
          textClass: 'text-red-dark',
          label: t('studentStatus.suspended'),
        };
      case 'ARCHIVED':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: t('studentStatus.archived'),
        };
      default:
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: status,
        };
    }
  };

  const config = getConfig();

  return (
    <div className="flex items-center">
      <Badge renderAsDot color={config.color} className={config.className} />
      <Text className={`ms-2 font-medium ${config.textClass}`}>
        {config.label}
      </Text>
    </div>
  );
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  onViewStudent: (student: TStudent) => void;
  /** RBAC: Optional - only provided when user has UPDATE_INSTRUCTORS permission */
  onUnassignStudent?: (student: TStudent) => void;
  newBadge?: React.ReactNode;
  translate: TableTranslationFn;
};

export const getColumns = ({ translate, ...props }: Columns) => {
  // Calculate the date threshold once to avoid creating new Date objects on every render
  const fiveDaysAgo = Date.now() - 120 * 60 * 60 * 1000;

  return [
    {
      title: <HeaderCell title={`${translate('forms.labels.student')} ID`} />,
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
          title={translate('forms.labels.student')}
        />
      ),
      dataIndex: 'student',
      key: 'student',
      width: 300,
      onHeaderCell: () => props.onHeaderCellClick('first_name'),
      render: (_: string, row: TStudent) => (
        <AvatarCard
          src={row.image?.url ?? ''}
          name={row.first_name + ' ' + row.last_name}
          description={`${row.email}`}
          // Render badge if created within the last 5 days
          badge={
            new Date(row.created_at).getTime() > fiveDaysAgo
              ? props.newBadge
              : false
          }
        />
      ),
    },
    {
      title: <HeaderCell title={translate('forms.labels.gender')} />,
      dataIndex: 'gender',
      key: 'gender',
      width: 100,
      render: (value: string) => {
        return (
          <Text className="font-medium text-gray-700">
            {translateGender(value, translate as (key: string) => string)}
          </Text>
        );
      },
    },
    {
      title: (
        <HeaderCell
          title={translate('forms.labels.birthDate')}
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
      title: <HeaderCell title={translate('language')} />,
      dataIndex: 'languages',
      key: 'languages',
      width: 150,
      render: (value: string[]) => {
        return (
          <Text className="font-medium text-gray-700">
            {value?.length ? value.join(', ') : '-'}
          </Text>
        );
      },
    },
    {
      title: <HeaderCell title={translate('forms.labels.phone')} />,
      dataIndex: 'telephone',
      key: 'telephone',
      width: 180,
      render: (value: any) => {
        return <Text className="font-medium text-gray-800">+{value}</Text>;
      },
    },
    {
      title: <HeaderCell title={translate('status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (value: string) => getStatusBadge(value, translate),
    },
    {
      // Need to avoid this issue -> <td> elements in a large <table> do not have table headers.
      title: (
        <HeaderCell title={translate('actionsColumn')} className="opacity-0" />
      ),
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (_: string, row: TStudent) => (
        <div className="flex items-center justify-end gap-3 pe-4">
          {/* RBAC: Unassign button only shown if user has UPDATE_INSTRUCTORS permission */}
          {props.onUnassignStudent && (
            <Tooltip
              size="sm"
              content={() => translate('forms.buttons.unassignStudent')}
              placement="top"
              color="invert"
              className="z-50"
            >
              <ActionIcon
                tag="span"
                size="sm"
                variant="outline"
                className="cursor-pointer hover:border-red-600 hover:text-red-600"
                onClick={() => props.onUnassignStudent!(row)}
              >
                <PiUserMinusBold className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}
          <Tooltip
            size="sm"
            content={() => translate('table.actions.view')}
            placement="top"
            color="invert"
            className="z-50"
          >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:text-gray-700"
              onClick={() => props.onViewStudent(row)}
            >
              <IoEyeOutline className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];
};
