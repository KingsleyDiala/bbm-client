'use client';

import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DateCell from '@/components/ui/date-cell';
import { PiPencilSimple, PiTrash } from 'react-icons/pi';
import {
  TCoupon,
  DiscountType,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';

// ============================================================================
// STATUS HELPERS
// ============================================================================

type CouponStatus = 'active' | 'inactive' | 'expired' | 'exhausted';

function getCouponStatus(coupon: TCoupon): CouponStatus {
  if (!coupon.is_active) return 'inactive';
  if (
    coupon.valid_until &&
    new Date(coupon.valid_until) < new Date()
  ) {
    return 'expired';
  }
  if (
    coupon.max_uses !== null &&
    coupon.current_uses >= coupon.max_uses
  ) {
    return 'exhausted';
  }
  return 'active';
}

const statusColorMap: Record<CouponStatus, { badge: string; text: string }> = {
  active: { badge: 'bg-green-500', text: 'text-green-700' },
  inactive: { badge: 'bg-gray-400', text: 'text-gray-600' },
  expired: { badge: 'bg-red-500', text: 'text-red-700' },
  exhausted: { badge: 'bg-orange-500', text: 'text-orange-700' },
};

// ============================================================================
// COLUMN TYPES
// ============================================================================

type ColumnsProps = {
  sortConfig?: { key: string; direction: string };
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onEdit: (coupon: TCoupon) => void;
  onDelete: (coupon: TCoupon) => void;
  canManage: boolean;
  t: (key: string) => string;
};

// ============================================================================
// GET COLUMNS
// ============================================================================

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  onEdit,
  onDelete,
  canManage,
  t,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell
        title={t('coupons.table.columns.code')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'code'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('code'),
    dataIndex: 'code',
    key: 'code',
    width: 140,
    render: (value: string) => (
      <Text className="font-mono text-sm font-semibold uppercase text-gray-900">
        {value}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('coupons.table.columns.name')}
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
    render: (value: string, row: TCoupon) => (
      <div>
        <Text className="font-medium text-gray-900">{value}</Text>
        {row.description && (
          <Text className="mt-0.5 text-xs text-gray-500 line-clamp-1">
            {row.description}
          </Text>
        )}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('coupons.table.columns.discount')} />,
    dataIndex: 'discount_value',
    key: 'discount_value',
    width: 150,
    render: (value: number, row: TCoupon) => (
      <Text className="font-semibold text-gray-900">
        {row.discount_type === DiscountType.PERCENTAGE
          ? `${value} %`
          : `${Number(value).toFixed(2).replace('.', ',')} €`}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('coupons.table.columns.categories')} />,
    dataIndex: 'applicable_categories',
    key: 'applicable_categories',
    width: 180,
    render: (value: CoverageCategory[]) => {
      if (
        !value ||
        value.length === 0 ||
        value.includes(CoverageCategory.ALL)
      ) {
        return (
          <Badge className="bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
            {t('coupons.table.allCategories')}
          </Badge>
        );
      }
      return (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 2).map((cat) => (
            <Badge
              key={cat}
              className="bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700"
            >
              {t(`coupons.categories.${cat}`)}
            </Badge>
          ))}
          {value.length > 2 && (
            <Badge className="bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
              +{value.length - 2}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    title: <HeaderCell title={t('coupons.table.columns.usage')} />,
    dataIndex: 'current_uses',
    key: 'current_uses',
    width: 130,
    render: (_: number, row: TCoupon) => (
      <Text className="text-gray-700">
        {row.current_uses} /{' '}
        {row.max_uses !== null
          ? row.max_uses
          : t('coupons.table.unlimited')}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('coupons.table.columns.validFrom')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'valid_from'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('valid_from'),
    dataIndex: 'valid_from',
    key: 'valid_from',
    width: 120,
    render: (value: string) => <DateCell date={new Date(value)} hideTime />,
  },
  {
    title: (
      <HeaderCell
        title={t('coupons.table.columns.validUntil')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'valid_until'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('valid_until'),
    dataIndex: 'valid_until',
    key: 'valid_until',
    width: 120,
    render: (value: string | null) =>
      value ? (
        <DateCell date={new Date(value)} hideTime />
      ) : (
        <Text className="text-gray-400">
          {t('coupons.table.noExpiry')}
        </Text>
      ),
  },
  {
    title: <HeaderCell title={t('coupons.table.columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 110,
    render: (_: any, row: TCoupon) => {
      const status = getCouponStatus(row);
      const colors = statusColorMap[status];
      return (
        <div className="flex items-center">
          <Badge className={colors.badge} renderAsDot />
          <Text className={`ms-2 font-medium ${colors.text}`}>
            {t(`coupons.status.${status}`)}
          </Text>
        </div>
      );
    },
  },
  ...(canManage
    ? [
        {
          title: (
            <HeaderCell title="" className="opacity-0" />
          ),
          dataIndex: 'action',
          key: 'action',
          width: 100,
          fixed: 'right' as const,
          render: (_: string, row: TCoupon) => (
            <div className="flex items-center justify-end gap-2 pe-4">
              <Tooltip
                size="sm"
                content={() => t('coupons.actions.edit')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  className="hover:text-gray-700"
                  onClick={() => onEdit(row)}
                >
                  <PiPencilSimple className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
              <Tooltip
                size="sm"
                content={() => t('coupons.actions.delete')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  size="sm"
                  variant="outline"
                  className="hover:text-red-600"
                  onClick={() => onDelete(row)}
                >
                  <PiTrash className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            </div>
          ),
        },
      ]
    : []),
];

export { getCouponStatus };
export type { CouponStatus };
