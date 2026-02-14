'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import TrashIcon from '@/components/icons/trash';
import { MdOutlinePriceChange } from 'react-icons/md';
import { TPriceListItem } from 'store/fs-manager/finsuite/price-list-store';
import {
  getLocalizedPriceListCategory,
  getLocalizedTrainingType,
} from '@/utils/translation-helpers';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
  // Action handlers - optional to support permission-based hiding
  onArchiveItem?: (id: string) => void;
  onEditItem?: (priceList: TPriceListItem) => void;
  onDeleteItem?: (item: TPriceListItem) => void;
  onRestoreItem?: (id: string) => void;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onEditItem,
  onDeleteItem,
  t,
  tCommon,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={tCommon('selectAll')}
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
    title: <HeaderCell title={t('entryType')} />,
    onHeaderCell: () => onHeaderCellClick('entry_type'),
    dataIndex: 'entry_type',
    key: 'id',
    width: 230,
    render: (_: string, row: TPriceListItem) => (
      <div className="flex items-center gap-3">
        <MdOutlinePriceChange className="h-8 w-8 flex-shrink-0 overflow-hidden object-contain" />
        <div className="ml-3 rtl:ml-0 rtl:mr-3">
          <Title
            as="h6"
            className={`mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium ${
              row.archived_at && 'text-gray-400'
            }`}
          >
            {getLocalizedTrainingType(row?.entry_type?.name, tCommon)}
          </Title>
        </div>
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('category')} />,
    onHeaderCell: () => onHeaderCellClick('category'),
    dataIndex: 'entry_type',
    key: 'category',
    width: 120,
    render: (_: string, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        {getLocalizedPriceListCategory(row?.entry_type?.category, tCommon)}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('class')} />,
    dataIndex: 'class',
    key: 'id',
    width: 120,
    render: (_: any, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        {row.class?.name}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('priceList')} />,
    dataIndex: 'price_List',
    key: 'id',
    width: 150,
    render: (_: any, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        {row.price_list?.name || 'N/A'}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('mainClassPrice')} />,
    dataIndex: 'main_class_price',
    key: 'id',
    width: 120,
    render: (main_class_price: number, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        €{main_class_price?.toFixed(2)}
      </span>
    ),
  },
  {
    title: <HeaderCell title={t('additionalClassPrice')} />,
    dataIndex: 'additional_class_price',
    key: 'id',
    width: 120,
    render: (additional_class_price: number, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        €{additional_class_price?.toFixed(2)}
      </span>
    ),
  },

  {
    title: <HeaderCell title={t('upgradePrice')} />,
    dataIndex: 'upgrade_price',
    key: 'id',
    width: 120,
    render: (_: any, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        €{row.upgrade_price?.toFixed(2)}
      </span>
    ),
  },

  {
    title: <HeaderCell title={t('taxRate')} />,
    dataIndex: 'tax_rate',
    key: 'id',
    width: 120,
    render: (_: any, row: TPriceListItem) => (
      <span
        className={`mr-6 block whitespace-nowrap ${
          row.archived_at && 'text-gray-400'
        }`}
      >
        {row.tax_rate?.rate?.toFixed(2)}%
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={tCommon('status')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'isActive'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('archived_at'),
    dataIndex: 'archived_at',
    key: 'id',
    width: 100,
    render: (archived_at: string | null) => {
      return (
        <>
          {archived_at ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1">
              <Badge renderAsDot />
              <span className="text-xs font-semibold text-gray-900">
                {tCommon('archived')}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
              <Badge renderAsDot color={archived_at ? 'DEFAULT' : 'success'} />
              <span className="text-xs font-semibold text-green-dark">
                {tCommon('active')}
              </span>
            </div>
          )}
        </>
      );
    },
  },
  {
    title: <HeaderCell className="ps-3" title={tCommon('actionsColumn')} />,
    dataIndex: 'action',
    key: 'action',
    width: 120,
    fixed: 'right',
    render: (_: string, row: TPriceListItem) => {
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
              content={() => tCommon('edit')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                disabled={!!row.archived_at}
                onClick={() => onEditItem(row)}
                size="sm"
                variant="outline"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}
          {/* Delete popover - only show if user has delete permission */}
          {onDeleteItem && (
            <Tooltip
              size="sm"
              content={() => tCommon('delete')}
              placement="top"
              color="invert"
            >
              <ActionIcon
                disabled={!!row.archived_at}
                onClick={() => onDeleteItem(row)}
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
