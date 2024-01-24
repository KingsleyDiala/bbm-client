'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import DeletePopover from '@/app/shared/delete-popover';
import { PiHouseBold } from 'react-icons/pi';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import Link from 'next/link';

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
  onDeleteItem: (id: string) => void;
  onEditItem: (id: string) => void;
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
    title: (
      <div className="ps-2">
        <Checkbox
          title={'Select All'}
          onChange={handleSelectAll}
          checked={checkedItems.length === data.length}
          className="cursor-pointer"
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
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
    title: <HeaderCell title="Name" />,
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'id',
    width: 400,
    render: (name: any) => (
      <div className="flex items-center">
        <PiHouseBold className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
        <div className="ml-3 rtl:ml-0 rtl:mr-3">
          <Title
            as="h6"
            className="mb-0.5 line-clamp-1 whitespace-nowrap !text-sm font-medium"
          >
            {name}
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
          sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('status'),
    dataIndex: 'isActive',
    key: 'id',
    width: 200,
    render: (isActive: any) => {
      return (
        <>
          {isActive === false ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-gray-100/80 px-2.5 py-1">
              <Badge renderAsDot />
              <span className="text-xs font-semibold text-gray-900">
                Inactive
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-full bg-green-lighter px-2.5 py-1">
              <Badge renderAsDot color={statusColors[isActive] as any} />
              <span className="text-xs font-semibold text-green-dark">
                Active
              </span>
            </div>
          )}
        </>
      );
    },
  },
  {
    title: (
      <HeaderCell title={<span className="whitespace-nowrap">Address</span>} />
    ),
    dataIndex: 'address',
    key: 'id',
    width: 400,
    render: (address: string) => (
      <span className="mr-6 block whitespace-nowrap">{address}</span>
    ),
  },
  {
    title: (
      <HeaderCell title={<span className="whitespace-nowrap">Postcode</span>} />
    ),
    dataIndex: 'postcode',
    key: 'id',
    width: 400,
    render: (postcode: string) => (
      <span className="mr-6 block whitespace-nowrap">{postcode}</span>
    ),
  },
  {
    title: (
      <HeaderCell title={<span className="whitespace-nowrap">City</span>} />
    ),
    dataIndex: 'city',
    key: 'id',
    width: 400,
    render: (city: string) => (
      <span className="mr-6 block whitespace-nowrap">{city}</span>
    ),
  },
  {
    title: (
      <HeaderCell
        className="ps-3"
        title={<span className="whitespace-nowrap">Actions</span>}
      />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 120,
    render: (_: string, row: any) => (
      <div className="flex items-center justify-end gap-3 pe-4">
        <Tooltip
          size="sm"
          content={() => 'Edit Branch'}
          placement="top"
          color="invert"
        >
          <ActionIcon
            onClick={() => onEditItem(row.id)}
            size="sm"
            variant="outline"
          >
            <PencilIcon className="h-4 w-4" />
          </ActionIcon>
        </Tooltip>
        <DeletePopover
          title={`Delete Branch`}
          description={`Are you sure you want to delete this branch?`}
          // @ts-ignore
          onDelete={() => onDeleteItem([row.id])}
        />
      </div>
    ),
  },
];
