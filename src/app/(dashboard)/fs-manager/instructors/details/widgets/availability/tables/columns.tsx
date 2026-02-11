'use client';

import { HeaderCell } from '@/components/ui/table';
import { Text } from '@/components/ui/text';
import { TAvailability } from 'store/fs-manager/types';

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  t: any;
};

export const getColumns = ({ t }: Columns) => {
  return [
    {
      title: <HeaderCell title={t('forms.labels.day')} key="day" />,
      dataIndex: 'day',
      key: 'day',
      width: 40,
      render: (value: string, row: TAvailability) => {
        const dayLabel = (t as (key: string) => string)(`dayNames.${value}`);
        return (
          <Text
            className={`font-medium text-gray-700 ${
              !row.is_available && 'opacity-40'
            }`}
          >
            {dayLabel || value}
          </Text>
        );
      },
    },
    {
      title: <HeaderCell title={t('forms.labels.timeFrom')} />,
      dataIndex: 'from_time',
      key: 'from_time',
      width: 30,
      render: (value: string, row: TAvailability) => (
        <Text
          className={`font-medium text-gray-700 ${
            !row.is_available && 'opacity-40'
          }`}
        >
          {value}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.timeTo')} />,
      dataIndex: 'till_time',
      key: 'till_time',
      width: 30,
      render: (value: string, row: TAvailability) => (
        <Text
          className={`font-medium text-gray-700 ${
            !row.is_available && 'opacity-40'
          }`}
        >
          {value}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('statusMessages.available')} />,
      dataIndex: 'is_available',
      key: 'is_available',
      width: 20,
      render: (value: string, row: TAvailability) => (
        <Text
          className={`font-medium text-gray-700 ${
            !row.is_available && 'opacity-40'
          }`}
        >
          {value ? t('yes') : t('no')}
        </Text>
      ),
    },
  ];
};
