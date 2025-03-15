'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import ActionPopover from '@/app/shared/delete-popover';
import { MdPriceChange } from 'react-icons/md';
import { TPriceList } from 'store/fs-manager/finsuite/price-list-store';
import AvatarCard from '@/components/ui/avatar-card';
import { TTrainingDetail } from '@/data/api/helper/fahrschule/finSuite/training-details';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onArchive: (id: number) => void;
  onEditItem: (id: number) => void;
  onRestore: (id: number) => void;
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
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Alle auswählen'}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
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
        <Checkbox
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Ausbildungsart" />,
    onHeaderCell: () => onHeaderCellClick('type'),
    dataIndex: 'type',
    key: 'id',
    width: 180,
    render: (_: string, row: TTrainingDetail) => (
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
            {row?.type}
          </Title>
        </div>
      </div>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">Pflichtstunden</span>}
      />
    ),
    dataIndex: 'mandatory_hours',
    key: 'mandatory_hours',
    width: 90,
    render: (_: any, row: TTrainingDetail) => (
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
    title: <HeaderCell title="Erstellt am" sortable />,
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 150,
    hidden: true,

    render: (_: string, row: TTrainingDetail) => (
      <AvatarCard
        className={`${row.archived_at && 'opacity-[0.6]'}`}
        src={<></>}
        name={format(row.created_at, 'd.MM.yyyy', { locale: de })}
        description={format(row.created_at, "HH:mm 'Uhr'", { locale: de })}
      />
    ),
  },
  {
    title: <HeaderCell title="Status" sortable />,
    dataIndex: 'archived_at',
    key: 'id',
    width: 120,
    render: (archived_at: string) => {
      return (
        <>
          {archived_at ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1 opacity-[0.7]">
              <Badge renderAsDot color={archived_at ? 'DEFAULT' : 'success'} />
              <span className="text-xs font-semibold text-gray-900">
                Archiviert
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
              <Badge renderAsDot color={archived_at ? 'DEFAULT' : 'success'} />
              <span className="text-xs font-semibold text-green-dark">
                Aktiv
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
        className="ps-3"
        title={<span className="whitespace-nowrap"></span>}
      />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 150,
    fixed: 'right',
    render: (_: string, row: TPriceList) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => 'Bearbeiten'}
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={() => onEditItem(row.id)}
            disabled={!!row.archived_at}
            size="sm"
            variant="outline"
          >
            <PencilIcon className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
        <ActionPopover
          title={row.archived_at ? `wiederherstellen` : `archivieren`}
          description={
            row.archived_at
              ? 'Dieser Eintrag wird zusammen mit allen zugehörigen Artikeln wiederhergestellt.'
              : 'Dieser Eintrag wird zusammen mit allen zugehörigen Artikeln archiviert. Möchtest du trotzdem fortfahren?'
          }
          onClick={() =>
            row.archived_at ? onRestore(row.id) : onArchive(row.id)
          }
          variant={row.archived_at ? 'restore' : 'archive'}
        />
      </div>
    ),
  },
];
