'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Progress } from '@heroui/react';

function getStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'unvollständig':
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

export const getColumns = ({}: Columns) => [
  {
    title: <HeaderCell title="Fahrt" />,
    dataIndex: 'type',
    key: 'id',
    width: 70,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Obligatorisch" />,
    dataIndex: 'mandatory',
    key: 'id',
    width: 50,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Gefahren" />,
    dataIndex: 'completed',
    key: 'id',
    width: 50,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'id',
    width: 80,
    render: (value: string) => getStatusBadge(value),
  },

  {
    title: <HeaderCell title="Fortschritt" />,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: any) => (
      <Progress
        aria-label="Progress..."
        className="w-full max-w-md"
        color="primary"
        showValueLabel={true}
        size="sm"
        value={(row.completed / row.mandatory) * 100}
      />
    ),
  },
];
