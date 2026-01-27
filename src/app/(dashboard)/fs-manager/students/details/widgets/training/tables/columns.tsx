'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Progress } from '@heroui/react';
import { TrainingProgressType } from 'store/fs-manager/master-data/types';
import { number, min, multiply, divide, max } from 'mathjs';
import { TableTranslationFn } from '@/hooks/use-translation';
import { getLocalizedTrainingType } from '@/utils/translation-helpers';

function getStatusBadge(status: string, translate: TableTranslationFn) {
  switch (status.toLowerCase()) {
    case 'unvollständig':
    case 'incomplete':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {translate('table.training.incomplete')}
          </Text>
        </div>
      );
    case 'vollständig':
    case 'complete':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {translate('table.training.complete')}
          </Text>
        </div>
      );
    case 'abgesagt':
    case 'cancelled':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">
            {translate('table.training.cancelled')}
          </Text>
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

// Calculate progress percentage safely with Math.js
const calculateProgress = (completed: number, mandatory: number) => {
  const completedNum = number(completed || 0); // Convert to number, default to 0
  const mandatoryNum = number(mandatory || 0); // Convert to number, default to 0

  // Return 100% if completed >= mandatory (including mandatory = 0 cases)
  if (completedNum >= mandatoryNum) return 100;

  // Return 0% if both are 0 or completed < mandatory and mandatory = 0
  if (mandatoryNum === 0) return 0;

  // Calculate and clamp percentage
  const percentage = multiply(divide(completedNum, mandatoryNum), 100);
  return min(max(percentage, 0), 100);
};

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  translate: TableTranslationFn;
};

export const getColumns = ({ translate }: Columns) => [
  {
    title: <HeaderCell title={translate('table.training.ride')} />,
    dataIndex: 'type',
    key: 'id',
    width: 70,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">
        {getLocalizedTrainingType(value, translate)}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={translate('table.training.mandatory')} />,
    dataIndex: 'mandatory_hours',
    key: 'id',
    width: 50,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title={translate('table.training.completed')} />,
    dataIndex: 'completed_hours',
    key: 'id',
    width: 50,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: <HeaderCell title={translate('table.training.status')} />,
    dataIndex: 'class_id',
    key: 'id',
    width: 80,
    render: (_: string, row: TrainingProgressType) =>
      row.mandatory_hours > row.completed_hours
        ? getStatusBadge('incomplete', translate)
        : getStatusBadge('complete', translate),
  },

  {
    title: <HeaderCell title={translate('table.training.progress')} />,
    dataIndex: 'action',
    key: 'action',
    width: 100,
    render: (_: string, row: TrainingProgressType) => (
      <Progress
        aria-label="Progress..."
        className="w-full max-w-md"
        color="primary"
        showValueLabel={true}
        size="sm"
        value={calculateProgress(row.completed_hours, row.mandatory_hours)}
      />
    ),
  },
];
