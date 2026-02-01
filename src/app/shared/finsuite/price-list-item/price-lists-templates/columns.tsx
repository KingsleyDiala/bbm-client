'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import { MdPriceChange, MdSettingsBackupRestore } from 'react-icons/md';
import { TPriceList } from 'store/fs-manager/finsuite/price-list-store';
import AvatarCard from '@/components/ui/avatar-card';
import { LiaStarSolid } from 'react-icons/lia';
import { PiArchiveBoxLight, PiPlus } from 'react-icons/pi';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onArchive?: (id: string) => void;
  onAddItem?: (id: string) => void;
  onEditItem?: (priceList: TPriceList) => void;
  onRestore?: (id: string) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
  // RBAC permission flags
  canEditItem?: boolean;
  canAddItem?: boolean;
  canArchiveItem?: boolean;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onArchive,
  onEditItem,
  onRestore,
  onAddItem,
  t,
  tCommon,
  canEditItem = true,
  canAddItem = true,
  canArchiveItem = true,
}: Columns) => {
  // Check if any action is available
  const hasAnyAction = canEditItem || canAddItem || canArchiveItem;

  return [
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
      title: <HeaderCell title={t('name')} />,
      onHeaderCell: () => onHeaderCellClick('name'),
      dataIndex: 'name',
      key: 'id',
      width: 220,
      render: (_: string, row: TPriceList) => (
        <div className="flex items-center gap-3">
          <MdPriceChange
            className={`h-8 w-8 flex-shrink-0 overflow-hidden object-contain ${
              row.archived_at && 'text-gray-400'
            }`}
          />
          <div className="ml-3 rtl:ml-0 rtl:mr-3">
            <Title
              as="h6"
              className={`mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium ${
                row.archived_at && 'text-gray-400'
              }`}
            >
              {row?.name}
            </Title>
          </div>
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('createdAt')} sortable />,
      onHeaderCell: () => onHeaderCellClick('date'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      hidden: 'date',

      render: (_: string, row: TPriceList) => (
        <AvatarCard
          className={`${row.archived_at && 'opacity-[0.6]'}`}
          src={<></>}
          name={new Date(row.created_at).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
          description={new Date(row.created_at).toLocaleTimeString(undefined, {
            hour: '2-digit',
            minute: '2-digit',
          })}
        />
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
      onHeaderCell: () => onHeaderCellClick('status'),
      dataIndex: 'archived_at',
      key: 'id',
      width: 120,
      render: (archived_at: string) => {
        return (
          <>
            {archived_at ? (
              <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1 opacity-[0.7]">
                <Badge
                  renderAsDot
                  color={archived_at ? 'DEFAULT' : 'success'}
                />
                <span className="text-xs font-semibold text-gray-900">
                  {tCommon('archived')}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
                <Badge
                  renderAsDot
                  color={archived_at ? 'DEFAULT' : 'success'}
                />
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
      title: (
        <HeaderCell
          title={<span className="whitespace-nowrap">{t('items')}</span>}
        />
      ),
      dataIndex: '_count',
      key: 'items',
      width: 90,
      render: (_: any, row: TPriceList) => (
        <span
          className={`mr-6 block whitespace-nowrap ${
            row.archived_at && 'text-gray-400'
          }`}
        >
          {row._count?.items}
        </span>
      ),
    },
    {
      title: (
        <HeaderCell
          title={<span className="whitespace-nowrap">{t('students')}</span>}
        />
      ),
      dataIndex: '_count',
      key: 'student',
      width: 90,
      render: (_: any, row: TPriceList) => (
        <span
          className={`mr-6 block whitespace-nowrap ${
            row.archived_at && 'text-gray-400'
          }`}
        >
          {row._count?.students}
        </span>
      ),
    },
    {
      title: <HeaderCell title={<span className="whitespace-nowrap"></span>} />,
      dataIndex: '_count',
      key: 'id',
      width: 50,
      render: (_: any, row: TPriceList) => {
        return row.is_standard ? (
          <span
            className={`mr-6 block whitespace-nowrap ${
              row.archived_at && 'text-gray-400'
            }`}
          >
            <LiaStarSolid
              className={`text-[1.2rem] text-primary ${
                row.archived_at && '!text-gray-400'
              }`}
            />
          </span>
        ) : null;
      },
    },
    // Only show actions column if user has any permissions
    ...(hasAnyAction
      ? [
          {
            title: (
              <HeaderCell
                className="ps-3"
                title={
                  <span className="whitespace-nowrap">
                    {tCommon('actionsColumn')}
                  </span>
                }
              />
            ),
            dataIndex: 'action',
            key: 'action',
            width: 150,
            fixed: 'right',
            render: (_: string, row: TPriceList) => (
              <div className="flex items-center justify-end gap-3 pe-4">
                {canAddItem && onAddItem && (
                  <Tooltip
                    size="sm"
                    content={() => t('newItem')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onAddItem(row.id)}
                      size="sm"
                      disabled={!!row.archived_at}
                      variant="outline"
                    >
                      <PiPlus className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canEditItem && onEditItem && (
                  <Tooltip
                    size="sm"
                    content={() => tCommon('edit')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onEditItem(row)}
                      disabled={!!row.archived_at}
                      size="sm"
                      variant="outline"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canArchiveItem && (onArchive || onRestore) && (
                  <Tooltip
                    size="sm"
                    content={() =>
                      row.archived_at
                        ? t('restorePriceList')
                        : t('archivePriceList')
                    }
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() =>
                        row.archived_at
                          ? onRestore?.(row.id)
                          : onArchive?.(row.id)
                      }
                      size="sm"
                      variant="outline"
                    >
                      {row.archived_at ? (
                        <MdSettingsBackupRestore className="h-4 w-4" />
                      ) : (
                        <PiArchiveBoxLight className="h-4 w-4" />
                      )}
                    </ActionIcon>
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];
};
