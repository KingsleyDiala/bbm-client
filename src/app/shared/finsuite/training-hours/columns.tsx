'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import { TTrainingHour } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { TbRoad } from 'react-icons/tb';
import { PiArchiveBoxLight, PiTrash } from 'react-icons/pi';
import AvatarCard from '@/components/ui/avatar-card';
import { MdSettingsBackupRestore } from 'react-icons/md';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onArchive?: (id: string) => void;
  onEditItem?: (id: string) => void;
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
  canEditItem?: boolean;
  canDeleteItem?: boolean;
  canArchiveItem?: boolean;
};

export const getColumns = ({
  data,
  checkedItems,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onArchive,
  onEditItem,
  onRestore,
  onDelete,
  t,
  tCommon,
  canEditItem = true,
  canDeleteItem = true,
  canArchiveItem = true,
}: Columns) => {
  const hasAnyAction = canEditItem || canDeleteItem || canArchiveItem;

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
      width: 40,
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
      title: <HeaderCell title={t('trainingType')} />,
      onHeaderCell: () => onHeaderCellClick('type'),
      dataIndex: 'type',
      key: 'id',
      width: 240,
      render: (_: string, row: TTrainingHour) => (
        <div className="flex items-center gap-3">
          <TbRoad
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
              {getLocalizedTrainingType(row?.type, tCommon)}
            </Title>
          </div>
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('class')} />,
      onHeaderCell: () => onHeaderCellClick('class'),
      dataIndex: 'class',
      key: 'id',
      width: 110,
      render: (_: string, row: TTrainingHour) => (
        <div className="rtl:ml-0 rtl:mr-3">
          <Title
            as="h6"
            className={`mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium ${
              row.archived_at && 'text-gray-400'
            }`}
          >
            {row?.class.name}
          </Title>
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('mandatoryHours')} />,
      dataIndex: 'mandatory_hours',
      key: 'id',
      width: 110,
      render: (_: any, row: TTrainingHour) => (
        <span
          className={`mr-6 block whitespace-nowrap ${
            row.archived_at && 'text-gray-400'
          }`}
        >
          {row.mandatory_hours}
        </span>
      ),
    },
    {
      title: <HeaderCell title={t('minutesPerHour')} />,
      dataIndex: 'mins_per_hour',
      key: 'id',
      width: 110,
      render: (_: any, row: TTrainingHour) => (
        <span
          className={`mr-6 block whitespace-nowrap ${
            row.archived_at && 'text-gray-400'
          }`}
        >
          {row.mins_per_hour}
        </span>
      ),
    },
    {
      title: <HeaderCell title={t('createdAt')} sortable />,
      onHeaderCell: () => onHeaderCellClick('created_at'),
      dataIndex: 'created_at',
      key: 'created_at',
      width: 200,
      hidden: true,
      render: (_: string, row: TTrainingHour) => (
        <AvatarCard
          className={`${row.archived_at && 'opacity-[0.6]'}`}
          src={<></>}
          name={format(parseISO(row.created_at), 'd.MM.yyyy', { locale: de })}
          description={format(parseISO(row.created_at), "HH:mm 'Uhr'", {
            locale: de,
          })}
        />
      ),
    },
    {
      title: <HeaderCell title={tCommon('status')} sortable />,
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

    ...(hasAnyAction
      ? [
          {
            title: <HeaderCell className="ps-3" title={''} />,
            dataIndex: 'action',
            key: 'action',
            width: 150,
            fixed: 'right',
            render: (_: string, row: TTrainingHour) => (
              <div className="flex items-center justify-end gap-3 pe-4">
                {canEditItem && onEditItem && !row.archived_at && (
                  <Tooltip
                    size="sm"
                    content={() => tCommon('edit')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onEditItem(row.id)}
                      disabled={!!row.archived_at}
                      size="sm"
                      variant="outline"
                      className="hover:!border-primary hover:!text-primary"
                    >
                      <PencilIcon className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canArchiveItem && row.archived_at && onRestore && (
                  <Tooltip
                    size="sm"
                    content={() => tCommon('restore')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onRestore(row.id)}
                      size="sm"
                      variant="outline"
                      className="hover:!border-success hover:!text-success"
                    >
                      <MdSettingsBackupRestore className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canArchiveItem && !row.archived_at && onArchive && (
                  <Tooltip
                    size="sm"
                    content={() => tCommon('archive')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onArchive(row.id)}
                      size="sm"
                      variant="outline"
                      className="hover:!border-warning hover:!text-warning"
                    >
                      <PiArchiveBoxLight className="h-4 w-4" />
                    </ActionIcon>
                  </Tooltip>
                )}
                {canDeleteItem && onDelete && (
                  <Tooltip
                    size="sm"
                    content={() => tCommon('delete')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      onClick={() => onDelete(row.id)}
                      size="sm"
                      variant="outline"
                      className="hover:!border-danger hover:!text-danger"
                    >
                      <PiTrash className="h-4 w-4" />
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
