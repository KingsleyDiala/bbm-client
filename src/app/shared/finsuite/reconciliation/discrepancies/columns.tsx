'use client';

import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import { HeaderCell } from '@/components/ui/table';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import {
  PiEyeDuotone,
  PiCheckCircleDuotone,
  PiNotePencilDuotone,
} from 'react-icons/pi';
import {
  FinancialDiscrepancy,
  DiscrepancyEntityType,
  DiscrepancyType,
  DiscrepancyStatus,
} from '@/types/reconciliation';

// ============================================================================
// TYPES
// ============================================================================

type SortConfig = {
  key: string;
  direction: string;
};

type ColumnsProps = {
  sortConfig?: SortConfig;
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onViewDetails: (discrepancy: FinancialDiscrepancy) => void;
  onResolve: (discrepancy: FinancialDiscrepancy) => void;
  t: (key: string) => string;
  tCommon: (key: string) => string;
  locale?: string;
};

// ============================================================================
// BADGE HELPERS
// ============================================================================

function EntityTypeBadge({
  type,
  t,
}: {
  type: DiscrepancyEntityType;
  t: (key: string) => string;
}) {
  const colorMap: Record<
    DiscrepancyEntityType,
    'primary' | 'secondary' | 'info' | 'warning'
  > = {
    [DiscrepancyEntityType.STUDENT]: 'primary',
    [DiscrepancyEntityType.BENEFACTOR]: 'secondary',
    [DiscrepancyEntityType.INVOICE]: 'info',
    [DiscrepancyEntityType.APPOINTMENT]: 'warning',
  };

  return (
    <Badge color={colorMap[type]} variant="flat" size="sm">
      {t(`entityTypes.${type}`)}
    </Badge>
  );
}

function DiscrepancyTypeBadge({
  type,
  t,
}: {
  type: DiscrepancyType;
  t: (key: string) => string;
}) {
  return (
    <Badge variant="outline" size="sm" className="text-gray-600">
      {t(`discrepancyTypes.${type}`)}
    </Badge>
  );
}

function StatusBadge({
  status,
  t,
}: {
  status: DiscrepancyStatus;
  t: (key: string) => string;
}) {
  const colorMap: Record<
    DiscrepancyStatus,
    'warning' | 'info' | 'success' | 'secondary' | 'danger'
  > = {
    [DiscrepancyStatus.PENDING]: 'warning',
    [DiscrepancyStatus.UNDER_REVIEW]: 'info',
    [DiscrepancyStatus.RESOLVED]: 'success',
    [DiscrepancyStatus.ACKNOWLEDGED]: 'secondary',
    [DiscrepancyStatus.FALSE_POSITIVE]: 'danger',
  };

  return (
    <Badge color={colorMap[status]} variant="flat" size="sm">
      {t(`status.${status}`)}
    </Badge>
  );
}

// ============================================================================
// COLUMNS
// ============================================================================

export function getColumns({
  sortConfig,
  onHeaderCellClick,
  onViewDetails,
  onResolve,
  t,
  locale = 'de',
}: ColumnsProps) {
  const dateLocale = locale === 'de' ? de : enUS;

  return [
    {
      title: (
        <HeaderCell
          title={t('table.entity')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'entity_type'
          }
        />
      ),
      dataIndex: 'entity_type',
      key: 'entity_type',
      width: 130,
      onHeaderCell: () => onHeaderCellClick('entity_type'),
      render: (value: DiscrepancyEntityType) => (
        <EntityTypeBadge type={value} t={t} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.type')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' &&
            sortConfig?.key === 'discrepancy_type'
          }
        />
      ),
      dataIndex: 'discrepancy_type',
      key: 'discrepancy_type',
      width: 180,
      onHeaderCell: () => onHeaderCellClick('discrepancy_type'),
      render: (value: DiscrepancyType) => (
        <DiscrepancyTypeBadge type={value} t={t} />
      ),
    },
    {
      title: <HeaderCell title={t('table.description')} />,
      dataIndex: 'description',
      key: 'description',
      width: 300,
      render: (value: string) => (
        <Tooltip size="sm" content={() => value} placement="top" color="invert">
          <span className="block">
            <Text className="line-clamp-2 text-sm text-gray-600">
              {value.length > 80 ? `${value.substring(0, 80)}...` : value}
            </Text>
          </span>
        </Tooltip>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.difference')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'difference'
          }
        />
      ),
      dataIndex: 'difference',
      key: 'difference',
      width: 120,
      onHeaderCell: () => onHeaderCellClick('difference'),
      render: (value: string) => (
        <Text className="font-medium text-red-600">{value}€</Text>
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.status')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'status'
          }
        />
      ),
      dataIndex: 'status',
      key: 'status',
      width: 120,
      onHeaderCell: () => onHeaderCellClick('status'),
      render: (value: DiscrepancyStatus) => (
        <StatusBadge status={value} t={t} />
      ),
    },
    {
      title: (
        <HeaderCell
          title={t('table.detectedAt')}
          sortable
          ascending={
            sortConfig?.direction === 'asc' && sortConfig?.key === 'detected_at'
          }
        />
      ),
      dataIndex: 'detected_at',
      key: 'detected_at',
      width: 150,
      onHeaderCell: () => onHeaderCellClick('detected_at'),
      render: (value: string) => (
        <Text className="text-sm text-gray-600">
          {format(new Date(value), 'dd.MM.yyyy HH:mm', { locale: dateLocale })}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('table.actions')} />,
      dataIndex: 'action',
      key: 'action',
      width: 120,
      render: (_: unknown, record: FinancialDiscrepancy) => (
        <div className="flex items-center gap-2">
          <Tooltip
            size="sm"
            content={() => t('actions.viewDetails')}
            placement="top"
            color="invert"
          >
            <span>
              <ActionIcon
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(record)}
              >
                <PiEyeDuotone className="h-4 w-4" />
              </ActionIcon>
            </span>
          </Tooltip>
          {(record.status === DiscrepancyStatus.PENDING ||
            record.status === DiscrepancyStatus.UNDER_REVIEW) && (
            <Tooltip
              size="sm"
              content={() => t('actions.resolve')}
              placement="top"
              color="invert"
            >
              <span>
                <ActionIcon
                  variant="outline"
                  size="sm"
                  onClick={() => onResolve(record)}
                >
                  <PiNotePencilDuotone className="h-4 w-4" />
                </ActionIcon>
              </span>
            </Tooltip>
          )}
          {record.status === DiscrepancyStatus.RESOLVED && (
            <Tooltip
              size="sm"
              content={() => t('actions.resolved')}
              placement="top"
              color="invert"
            >
              <span>
                <ActionIcon variant="flat" size="sm" color="success" disabled>
                  <PiCheckCircleDuotone className="h-4 w-4" />
                </ActionIcon>
              </span>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];
}
