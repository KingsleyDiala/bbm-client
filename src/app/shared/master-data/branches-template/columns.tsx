'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import { PiBuildingsLight } from 'react-icons/pi';
import { TBranch } from '@/data/api/helper/fahrschule/branch';
import TrashIcon from '@/components/icons/trash';

const statusColors = {
  false: '',
  true: 'success',
} as { [key: string]: string };

type TranslationFn = (key: string) => string;

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string | string[]) => void;
  onEditItem?: (branch: TBranch) => void;
  // Translation function for i18n support
  t: TranslationFn;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onDeleteItem,
  onEditItem,
  t,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={'Select All'}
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
    fixed: 'left',
    render: (_: any, row: any) => (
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
    title: <HeaderCell title={t('table.name')} />,
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'id',
    width: 400,
    render: (_: string, row: TBranch) => (
      <div className={`flex items-center ${!row.is_active && 'opacity-40'}`}>
        <PiBuildingsLight className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
        <div className="ml-3 rtl:ml-0 rtl:mr-3">
          <Title
            as="h6"
            className="mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium"
          >
            {row?.name}
          </Title>
        </div>
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('status')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('status'),
    dataIndex: 'is_active',
    key: 'id',
    width: 150,
    render: (is_active: any) => {
      return (
        <div className={`${!is_active && 'opacity-40'}`}>
          {is_active === false ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1">
              <Badge renderAsDot />
              <span className="text-xs font-semibold text-gray-900">
                {t('inactive')}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
              <Badge renderAsDot color={statusColors[is_active] as any} />
              <span className="text-xs font-semibold text-green-dark">
                {t('active')}
              </span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">{t('table.address')}</span>}
      />
    ),
    dataIndex: 'address',
    key: 'id',
    width: 230,
    render: (address: string, row: TBranch) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          !row.is_active && 'opacity-40'
        }`}
      >
        {address}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">{t('table.postcode')}</span>}
      />
    ),
    dataIndex: 'postcode',
    key: 'id',
    width: 150,
    render: (postcode: string, row: TBranch) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          !row.is_active && 'opacity-40'
        }`}
      >
        {postcode}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">{t('table.city')}</span>}
      />
    ),
    dataIndex: 'city',
    key: 'id',
    width: 200,
    render: (city: string, row: TBranch) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          !row.is_active && 'opacity-40'
        }`}
      >
        {city}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">{t('table.phone')}</span>}
      />
    ),
    dataIndex: 'phone',
    key: 'id',
    width: 180,
    render: (phone: string, row: TBranch) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          !row.is_active && 'opacity-40'
        }`}
      >
        {phone || '-'}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">{t('table.email')}</span>}
      />
    ),
    dataIndex: 'email',
    key: 'id',
    width: 250,
    render: (email: string, row: TBranch) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          !row.is_active && 'opacity-40'
        }`}
      >
        {email || '-'}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        className="ps-3"
        title={<span className="whitespace-nowrap"></span>}
      />
    ),
    fixed: 'right',
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: TBranch) => {
      // If no actions available, return empty div
      if (!onEditItem && !onDeleteItem) {
        return <div className="pe-4" />;
      }

      return (
        <div className="flex items-center justify-end gap-3 pe-4">
          {/* Edit button - only show if user has update permission */}
          {onEditItem && (
            <Tooltip
              size="sm"
              content={() => t('edit')}
              placement="top"
              color="invert"
              className="hover:!border-primary hover:text-primary"
            >
              <ActionIcon
                onClick={() => onEditItem(row)}
                size="sm"
                variant="outline"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}

          {/* Delete button - only show if user has delete permission */}
          {onDeleteItem && (
            <Tooltip
              size="sm"
              content={() => t('delete')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onDeleteItem([row.id])}
                size="sm"
                variant="outline"
                className="hover:!border-danger hover:text-danger"
              >
                <TrashIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}
        </div>
      );
    },
  },
];
