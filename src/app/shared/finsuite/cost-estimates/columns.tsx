'use client';

import dynamic from 'next/dynamic';
import { HeaderCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { Tooltip } from '@/components/ui/tooltip';
import { ActionIcon } from '@/components/ui/action-icon';
import DateCell from '@/components/ui/date-cell';
import { HiDotsVertical } from 'react-icons/hi';
import {
  PiDownload,
  PiSpinner,
  PiEnvelope,
  PiTrash,
  PiEye,
} from 'react-icons/pi';
import {
  CostEstimate,
  CostEstimateStatus,
  CostEstimateType,
} from '@/data/api/helper/fahrschule/cost-estimate-data';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import cn from '@/utils/class-names';

// Dynamically import heavy dropdown for performance
const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

// ============================================================================
// TYPE BADGE
// ============================================================================

function getTypeBadge(type: CostEstimateType, t: (key: string) => string) {
  const colorMap: Record<CostEstimateType, { bg: string; text: string }> = {
    [CostEstimateType.STUDENT]: { bg: 'bg-blue-100', text: 'text-blue-700' },
    [CostEstimateType.CUSTOM]: { bg: 'bg-purple-100', text: 'text-purple-700' },
  };

  const colors = colorMap[type] || { bg: 'bg-gray-100', text: 'text-gray-700' };

  return (
    <Badge
      className={`${colors.bg} ${colors.text} px-2 py-0.5 text-xs font-medium`}
    >
      {t(`type.${type}`)}
    </Badge>
  );
}

// ============================================================================
// STATUS BADGE
// ============================================================================

function getStatusBadge(
  status: CostEstimateStatus,
  t: (key: string) => string
) {
  const colorMap: Record<string, { badge: string; text: string }> = {
    DRAFT: { badge: 'bg-gray-400', text: 'text-gray-600' },
    SENT: { badge: 'bg-green-500', text: 'text-green-700' },
    EXPIRED: { badge: 'bg-red-500', text: 'text-red-700' },
  };

  const colors = colorMap[status] || colorMap.DRAFT;

  return (
    <div className="flex items-center">
      <Badge className={colors.badge} renderAsDot />
      <Text className={`ms-2 font-medium ${colors.text}`}>
        {t(`status.${status}`)}
      </Text>
    </div>
  );
}

// ============================================================================
// COLUMN TYPES
// ============================================================================

type ColumnsProps = {
  sortConfig?: { key: string; direction: string };
  onHeaderCellClick: (value: string) => { onClick: () => void };
  onPreviewPdf: (estimate: CostEstimate) => void;
  onDownloadPdf: (estimateId: string, estimateNumber: string) => void;
  onSendEmail: (estimate: CostEstimate) => void;
  onDelete: (estimate: CostEstimate) => void;
  downloadingEstimateId: string | null;
  previewingEstimateId: string | null;
  t: (key: string) => string;
  tCommon: (key: string) => string;
};

// ============================================================================
// GET COLUMNS
// ============================================================================

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  onPreviewPdf,
  onDownloadPdf,
  onSendEmail,
  onDelete,
  downloadingEstimateId,
  previewingEstimateId,
  t,
  tCommon,
}: ColumnsProps) => [
  {
    title: (
      <HeaderCell
        title={t('table.columns.estimateNumber')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' &&
          sortConfig?.key === 'estimate_number'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('estimate_number'),
    dataIndex: 'estimate_number',
    key: 'estimate_number',
    width: 150,
    render: (_: number, row: CostEstimate) => (
      <Text className="font-medium text-gray-900">
        {row.estimate_number_formatted || `#${row.estimate_number}`}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.columns.type')} />,
    dataIndex: 'type',
    key: 'type',
    width: 120,
    render: (value: CostEstimateType) => getTypeBadge(value, t),
  },
  {
    title: <HeaderCell title={t('table.columns.recipient')} />,
    dataIndex: 'recipient',
    key: 'recipient',
    width: 250,
    render: (_: any, row: CostEstimate) => {
      const displayName = row.student
        ? `${row.student.first_name} ${row.student.last_name}`
        : row.recipient_name;

      const email = row.student?.email || row.recipient_email;

      return (
        <div className="flex flex-col">
          <Text className="font-medium text-gray-900">{displayName}</Text>
          {email && <Text className="text-xs text-gray-500">{email}</Text>}
        </div>
      );
    },
  },
  {
    title: <HeaderCell title={t('table.columns.class')} />,
    dataIndex: 'class',
    key: 'class',
    width: 120,
    render: (_: any, row: CostEstimate) => (
      <Text className="text-gray-700">{row.class?.name || '-'}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.createdAt')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'created_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 140,
    render: (value: string) => <DateCell date={new Date(value)} hideTime />,
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.validUntil')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'valid_until'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('valid_until'),
    dataIndex: 'valid_until',
    key: 'valid_until',
    width: 150,
    render: (value: string, row: CostEstimate) => {
      const isExpired =
        row.status === CostEstimateStatus.EXPIRED ||
        new Date(value) < new Date();

      return (
        <div className="flex items-center gap-1">
          <DateCell date={new Date(value)} hideTime />
          {isExpired && row.status !== CostEstimateStatus.EXPIRED && (
            <Badge size="sm" color="danger" className="ml-1 text-xs">
              {t('table.expired')}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        title={t('table.columns.amount')}
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'total_amount'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('total_amount'),
    dataIndex: 'total_amount',
    key: 'total_amount',
    width: 130,
    render: (value: number) => (
      <Text className="font-semibold text-gray-900">
        {convertToDecimalPlaces(value)} &euro;
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('table.columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 120,
    render: (value: CostEstimateStatus) => getStatusBadge(value, t),
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 80,
    fixed: 'right',
    render: (_: string, row: CostEstimate) => {
      const isDownloading = downloadingEstimateId === row.id;
      const isPreviewing = previewingEstimateId === row.id;

      // Build dropdown items based on status and type
      const actionItems = [
        // Preview PDF - always visible
        {
          title: isPreviewing ? t('actions.loading') : t('actions.preview'),
          description: t('actions.previewDesc'),
          startContent: isPreviewing ? (
            <PiSpinner className={cn(iconClasses, 'animate-spin')} />
          ) : (
            <PiEye className={iconClasses} />
          ),
          onClick: () => onPreviewPdf(row),
          color: 'primary' as const,
          disabled: isPreviewing,
        },
        // Download PDF - always visible
        {
          title: isDownloading
            ? t('actions.downloading')
            : t('actions.downloadPdf'),
          description: t('actions.downloadPdfDesc'),
          startContent: isDownloading ? (
            <PiSpinner className={cn(iconClasses, 'animate-spin')} />
          ) : (
            <PiDownload className={iconClasses} />
          ),
          onClick: () =>
            onDownloadPdf(
              row.id,
              row.estimate_number_formatted || `${row.estimate_number}`
            ),
          color: 'primary' as const,
          disabled: isDownloading,
        },
        // Send Email - only for DRAFT and SENT (not EXPIRED)
        ...(row.status !== CostEstimateStatus.EXPIRED
          ? [
              {
                title: t('actions.sendEmail'),
                description: t('actions.sendEmailDesc'),
                startContent: <PiEnvelope className={iconClasses} />,
                onClick: () => onSendEmail(row),
                color: 'primary' as const,
              },
            ]
          : []),
      ];

      // Build danger zone items (delete)
      const dangerItems =
        row.status === CostEstimateStatus.DRAFT
          ? [
              {
                title: t('actions.delete'),
                description: t('actions.deleteDesc'),
                startContent: (
                  <PiTrash className={cn(iconClasses, 'text-danger')} />
                ),
                onClick: () => onDelete(row),
                className: 'text-danger',
                color: 'danger' as const,
              },
            ]
          : [];

      // Build sections
      const sections = [
        {
          title: tCommon('actions.actions'),
          dropdownItems: actionItems,
        },
        ...(dangerItems.length > 0
          ? [
              {
                title: tCommon('actions.dangerZone'),
                dropdownItems: dangerItems,
              },
            ]
          : []),
      ];

      return (
        <div className="flex items-center justify-end gap-3 pe-3">
          <DropdownMenuComponent
            button={
              <Tooltip
                size="sm"
                content={() => tCommon('actions.actions')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  tag="span"
                  size="sm"
                  variant="outline"
                  className="cursor-pointer hover:!border-primary hover:text-primary"
                >
                  <HiDotsVertical className="h-4 w-4 opacity-60" />
                </ActionIcon>
              </Tooltip>
            }
            section={sections}
          />
        </div>
      );
    },
  },
];
