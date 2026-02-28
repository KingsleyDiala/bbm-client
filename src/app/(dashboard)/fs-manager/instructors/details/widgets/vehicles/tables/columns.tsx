'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { PiTrashBold } from 'react-icons/pi';
import type { CommonTranslationFn } from '@/types/i18n';

function getStatusBadge(status: string, t: CommonTranslationFn) {
  const getConfig = () => {
    switch (status?.toUpperCase()) {
      case 'ACTIVE':
      case 'AKTIV':
        return {
          color: 'success' as const,
          textClass: 'text-green-dark',
          label: t('vehicleStatus.aktiv'),
        };
      case 'IN_MAINTENANCE':
      case 'WERKSTADT':
      case 'WORKSHOP':
        return {
          color: 'warning' as const,
          textClass: 'text-orange-dark',
          label: t('vehicleStatus.inWartung'),
        };
      case 'INACTIVE':
      case 'INAKTIV':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: t('vehicleStatus.inaktiv'),
        };
      case 'DAMAGED':
        return {
          color: 'danger' as const,
          textClass: 'text-red-dark',
          label: t('vehicleStatus.beschadigt'),
        };
      case 'RESERVED':
        return {
          color: 'info' as const,
          textClass: 'text-blue-dark',
          label: t('vehicleStatus.reserviert'),
        };
      case 'ARCHIVED':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: t('vehicleStatus.archived'),
        };
      default:
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          label: status,
        };
    }
  };

  const config = getConfig();

  return (
    <div className="flex items-center">
      <Badge renderAsDot color={config.color} className={config.className} />
      <Text className={`ms-2 font-medium ${config.textClass}`}>
        {config.label}
      </Text>
    </div>
  );
}

type Columns = {
  sortConfig?: any;
  onDeleteItem: (id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (event: React.ChangeEvent<HTMLInputElement>, id: string) => void;
  t: CommonTranslationFn;
  onUnassignVehicle?: (vehicle: any) => void;
};

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  t,
  onUnassignVehicle,
}: Columns) => {
  const columns: any[] = [
    {
      title: (
        <HeaderCell
          title={t('forms.labels.vehicle')}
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
      width: 200,
      render: (value: string) => (
        <Text className="font-medium text-gray-700">{value}</Text>
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.licensePlate')} />,
      dataIndex: 'license_plate',
      key: 'license_plate',
      width: 130,
      render: (value: string) => (
        <Text className="font-medium text-gray-700">{value}</Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('forms.labels.transmission')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'transmission'
          }
        />
      ),
      onHeaderCell: () => onHeaderCellClick('transmission'),
      dataIndex: 'transmission',
      key: 'transmission',
      width: 150,
      render: (value: string) => {
        const lower = value?.toLowerCase();
        const translatedTransmission =
          lower === 'schaltung' || lower === 'manual'
            ? t('vehicleTransmissions.manual')
            : lower === 'automatik' || lower === 'automatic'
            ? t('vehicleTransmissions.automatic')
            : value;
        return (
          <Text className="font-medium text-gray-700">
            {translatedTransmission}
          </Text>
        );
      },
    },
    {
      title: <HeaderCell title={t('forms.labels.currentMileage')} />,
      dataIndex: 'current_millage',
      key: 'current_millage',
      width: 150,
      render: (value: number) => (
        <Text className="font-medium text-gray-700">
          {value ? `${value.toLocaleString()} km` : '-'}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.class')} />,
      dataIndex: 'classes',
      key: 'classes',
      width: 120,
      render: (classes: string[]) => {
        if (!classes || classes.length === 0) {
          return <Text className="font-medium text-gray-400">-</Text>;
        }

        const displayClasses = classes.slice(0, 4);
        const remainingCount = classes.length - 4;
        const allClassesText = classes.join(', ');

        return (
          <div className="flex items-center gap-1.5">
            <Text className="font-medium text-gray-700">
              {displayClasses.join(', ')}
            </Text>
            {remainingCount > 0 && (
              <Tooltip
                size="sm"
                content={() => (
                  <div className="max-w-xs">
                    <Text className="text-xs font-medium ">
                      {allClassesText}
                    </Text>
                  </div>
                )}
                placement="top"
                color="invert"
                className="z-[9999]"
              >
                <span>
                  <Badge size="sm" className="cursor-help">
                    +{remainingCount}
                  </Badge>
                </span>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: <HeaderCell title={t('forms.labels.status')} />,
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (value: string) => getStatusBadge(value, t),
    },
  ];

  // Add Actions column if onUnassignVehicle is provided
  if (onUnassignVehicle) {
    columns.push({
      title: <HeaderCell title={t('actionsColumn')} className="opacity-0" />,
      dataIndex: 'action',
      key: 'action',
      width: 70,
      render: (_: string, row: any) => (
        <div className="flex items-center justify-end gap-3 pe-4">
          <Tooltip
            size="sm"
            content={() => t('forms.buttons.unassignVehicle')}
            placement="top"
            color="invert"
            className="z-[9999]"
          >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className="cursor-pointer hover:border-red-600 hover:text-red-600"
              onClick={() => onUnassignVehicle(row)}
            >
              <PiTrashBold className="h-4 w-4" />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    });
  }

  return columns;
};
