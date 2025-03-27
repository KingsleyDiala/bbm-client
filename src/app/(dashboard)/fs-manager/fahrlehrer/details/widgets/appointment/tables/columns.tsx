'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import DateCell from '@/components/ui/date-cell';
import { TTrainingAppointment } from 'store/fs-manager/types';

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'ausstehend':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">{status}</Text>
        </div>
      );
    case 'abgeschlossen':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    case 'abgesagt':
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
        title="Begin"
        sortable
        ascending={sortConfig?.direction === 'asc' && sortConfig?.key === 'end'}
      />
    ),
    onHeaderCell: () => onHeaderCellClick('start'),
    dataIndex: 'start',
    key: 'start',
    width: 200,
    render: (_: Date, row: TTrainingAppointment) => {
      return <DateCell date={new Date(row.start)} />;
    },
  },
  {
    title: (
      <HeaderCell
        title="Ende"
        sortable
        ascending={sortConfig?.direction === 'asc' && sortConfig?.key === 'end'}
      />
    ),
    onHeaderCell: () => onHeaderCellClick('end'),
    dataIndex: 'end',
    key: 'end',
    width: 200,
    render: (_: Date, row: TTrainingAppointment) => {
      return <DateCell date={new Date(row.end)} />;
    },
  },
  {
    title: (
      <HeaderCell
        sortable
        title="Fahrt"
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'type'
        }
      />
    ),
    dataIndex: 'type',
    key: 'type',
    width: 150,
    onHeaderCell: () => onHeaderCellClick('type'),
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },

  {
    title: (
      <HeaderCell
        sortable
        title="Stunden"
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'units'
        }
      />
    ),
    dataIndex: 'units',
    key: 'units',
    width: 140,
    onHeaderCell: () => onHeaderCellClick('units'),
    render: (value: string) => (
      <Text className="ml-5 font-medium text-gray-700">{value ?? 1}</Text>
    ),
  },

  {
    title: (
      <HeaderCell
        title="Preis"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'price'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('price'),
    dataIndex: 'price',
    key: 'price',
    width: 150,
    render: (value: string) => {
      return (
        <Text className="font-medium text-gray-700">€ {value ?? '0,00'}</Text>
      );
    },
  },
  {
    title: <HeaderCell title="Klasse" />,
    dataIndex: 'payments',
    key: 'payments',
    width: 150,
    render: (_: string, row: TTrainingAppointment) => (
      <Text className="font-medium text-gray-700">
        Klasse {row.class?.name ?? 'unbekannt'}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 150,
    render: (value: string) => getStatusBadge(value),
  },
];
