'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'werkstadt':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'aktiv':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'inaktiv':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{status}</Text>
        </div>
      );
  }
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
};

export const getColumns = ({ sortConfig, onHeaderCellClick }: Columns) => [
  {
    title: (
      <HeaderCell
        title="Fahrzeug"
        key="name"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'name'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('name'),
    dataIndex: 'name',
    key: 'name',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Kennzeichnung" />,
    dataIndex: 'license_plate',
    key: 'license_plate',
    width: 100,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Betrieb"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'transmission'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('transmission'),
    dataIndex: 'transmission',
    key: 'transmission',
    width: 70,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Klasse" />,
    dataIndex: 'class',
    key: 'class',
    width: 60,
    render: (_: any, row: TVehicle) => {
      return (
        <Text className="font-medium text-gray-700">
          {row.classes.join(', ')}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 70,
    render: (value: string) => getStatusBadge(value),
  },
];
