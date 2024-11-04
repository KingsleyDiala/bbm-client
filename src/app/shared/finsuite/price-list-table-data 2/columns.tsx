'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import ActionPopover from '@/app/shared/delete-popover';
import {
  PiMotorcycleFill,
  PiPoliceCarDuotone,
  PiTruck,
  PiBusFill,
} from 'react-icons/pi';
import { FaTractor } from 'react-icons/fa6';
import { IoIosSchool } from 'react-icons/io';
import { GiSailboat, GiCarWheel } from 'react-icons/gi';
import { TbDrone } from 'react-icons/tb';
import { TbCertificate } from 'react-icons/tb';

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

const getIcon = (category: string) => {
  switch (category) {
    case 'Motorrad':
      return (
        <PiMotorcycleFill className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'PKW':
      return (
        <PiPoliceCarDuotone className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'LKW':
      return (
        <PiTruck className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Bus':
      return (
        <PiBusFill className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Traktor':
      return (
        <FaTractor className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Seminar':
      return (
        <IoIosSchool className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Qualifikation':
      return (
        <TbCertificate className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Boot':
      return (
        <GiSailboat className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    case 'Drohne':
      return (
        <TbDrone className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
    default:
      return (
        <GiCarWheel className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-full  object-contain shadow-xl" />
      );
  }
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
    width: 200,
    render: (_: string, row: any) => (
      <div className="flex items-center gap-3">
        {getIcon(row?.category)}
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
          sortConfig?.direction === 'asc' && sortConfig?.key === 'isActive'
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
      <HeaderCell title={<span className="whitespace-nowrap">Category</span>} />
    ),
    dataIndex: 'category',
    key: 'id',
    width: 200,
    render: (category: string) => (
      <span className="mr-6 block whitespace-nowrap">{category}</span>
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
          content={() => 'Edit Class'}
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
        <ActionPopover
          title={`Delete Class`}
          description={`Are you sure you want to delete this class?`}
          // @ts-ignore
          onDelete={() => onDeleteItem([row.id])}
        />
      </div>
    ),
  },
];
