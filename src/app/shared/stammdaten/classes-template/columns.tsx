'use client';

import { Title } from '@/components/ui/text';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import PencilIcon from '@/components/icons/pencil';
import {
  PiMotorcycleLight,
  PiPoliceCarDuotone,
  PiTruck,
  PiBusLight,
} from 'react-icons/pi';
import { FaTractor } from 'react-icons/fa6';
import { IoIosSchool } from 'react-icons/io';
import { GiSailboat, GiCarWheel } from 'react-icons/gi';
import { TbDrone } from 'react-icons/tb';
import { TbCertificate } from 'react-icons/tb';
import { TClass } from '@/data/api/helper/fahrschule/class';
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
  onEditItem?: (item: TClass) => void;
};

export const getClassIcon = (
  category:
    | 'Motorrad'
    | 'PKW'
    | 'LKW'
    | 'Bus'
    | 'Traktor'
    | 'Seminar'
    | 'Qualifikation'
    | 'Boot'
    | 'Drohne'
) => {
  switch (category) {
    case 'Motorrad':
      return (
        <PiMotorcycleLight className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'PKW':
      return (
        <PiPoliceCarDuotone className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'LKW':
      return (
        <PiTruck className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Bus':
      return (
        <PiBusLight className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Traktor':
      return (
        <FaTractor className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Seminar':
      return (
        <IoIosSchool className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Qualifikation':
      return (
        <TbCertificate className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Boot':
      return (
        <GiSailboat className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    case 'Drohne':
      return (
        <TbDrone className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
      );
    default:
      return (
        <GiCarWheel className="h-8 w-8 flex-shrink-0 overflow-hidden   object-contain " />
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
        <CheckboxComponent
          label={'Alle auswählen'}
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
    width: 200,
    render: (_: string, row: any) => (
      <div className="flex items-center gap-3">
        {getClassIcon(row?.category)}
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
    onHeaderCell: () => onHeaderCellClick('is_active'),
    dataIndex: 'is_active',
    key: 'id',
    width: 200,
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
      <HeaderCell
        title={<span className="whitespace-nowrap">Kategorie</span>}
      />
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
        title={<span className="whitespace-nowrap"></span>}
      />
    ),
    dataIndex: 'action',
    key: 'action',
    width: 110,
    fixed: 'right',
    render: (_: string, row: any) => {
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
              content={() => 'Klasse bearbeiten'}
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
