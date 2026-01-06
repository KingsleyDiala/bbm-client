'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import { PiBuildingsLight } from 'react-icons/pi';
import { TTuv } from '@/data/api/helper/fahrschule/tuv';
import TrashIcon from '@/components/icons/trash';

const statusColors = {
  false: '',
  true: 'success',
} as { [key: string]: string };

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onEditItem?: (item: TTuv) => void;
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
}: Columns) => [
  {
    fixed: 'left',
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
    title: <HeaderCell title="Name" />,
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'id',
    width: 400,
    render: (_: string, row: any) => (
      <div className="flex items-center">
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
        title="Status"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'is_active'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('is_active'),
    dataIndex: 'is_active',
    key: 'id',
    width: 150,
    render: (is_active: any) => {
      return (
        <>
          {is_active === false ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1">
              <Badge renderAsDot />
              <span className="text-xs font-semibold text-gray-900">
                Inaktiv
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
              <Badge renderAsDot color={statusColors[is_active] as any} />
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
      <HeaderCell title={<span className="whitespace-nowrap">Adresse</span>} />
    ),
    dataIndex: 'address',
    key: 'id',
    width: 200,
    render: (address: string) => (
      <span className="mr-6 block whitespace-nowrap">{address}</span>
    ),
  },
  {
    title: (
      <HeaderCell
        title={<span className="whitespace-nowrap">Postleitzahl</span>}
      />
    ),
    dataIndex: 'postcode',
    key: 'id',
    width: 150,
    render: (postcode: string) => (
      <span className="mr-6 block whitespace-nowrap">{postcode}</span>
    ),
  },
  {
    title: (
      <HeaderCell title={<span className="whitespace-nowrap">Stadt</span>} />
    ),
    dataIndex: 'city',
    key: 'id',
    width: 150,
    render: (city: string) => (
      <span className="mr-6 block whitespace-nowrap">{city}</span>
    ),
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
    width: 120,
    fixed: 'right',
    render: (_: string, row: TTuv) => {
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
              content={() => 'Bearbeiten'}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onEditItem(row)}
                size="sm"
                variant="outline"
                className="hover:!border-primary hover:!text-primary"
              >
                <PencilIcon className="h-4 w-4" />
              </ActionIcon>
            </Tooltip>
          )}

          {/* Delete button - only show if user has delete permission */}
          {onDeleteItem && (
            <Tooltip
              size="sm"
              content={() => 'Löschen'}
              placement="top"
              color="invert"
            >
              <ActionIcon
                onClick={() => onDeleteItem(row.id)}
                size="sm"
                variant="outline"
                className="hover:!border-danger hover:!text-danger"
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
