'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import { ActionIcon } from '@/components/ui/action-icon';
import PencilIcon from '@/components/icons/pencil';
import { IoCarSport } from 'react-icons/io5';
import { PiMotorcycle, PiTruck, PiBus, PiVan } from 'react-icons/pi';
import { GiFarmTractor } from 'react-icons/gi';
import cn from '@/utils/class-names';
import { TVehicle } from '@/data/api/helper/fahrschule/vehicle';
import CheckboxComponent from '@/components/ui/checkbox-component';
import AvatarCard from '@/components/ui/avatar-card';
import { PiArchiveBoxLight } from 'react-icons/pi';
import { MdSettingsBackupRestore } from 'react-icons/md';
import { CommonTranslationFn } from '@/types/i18n';
import dynamic from 'next/dynamic';
import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { MdBuild, MdOutlineWarning, MdCheckCircle } from 'react-icons/md';
import { PiWarningCircleBold } from 'react-icons/pi';

const DropdownMenuComponent = dynamic(
  () => import('@/components/ui/dropdown-menu'),
  { ssr: false }
);
import TrashIcon from '@/components/icons/trash';
import { useCommonTranslation } from '@/hooks/use-translation';

// Dynamically import heavy subcomponents for performance

function TransmissionCell({
  value,
  isArchived,
}: {
  value: string;
  isArchived: boolean;
}) {
  const { t } = useCommonTranslation();
  const lower = value?.toLowerCase();
  const translated =
    lower === 'schaltung' || lower === 'manual'
      ? t('vehicleTransmissions.manual')
      : lower === 'automatik' || lower === 'automatic'
      ? t('vehicleTransmissions.automatic')
      : value;
  return (
    <Text
      className={cn('font-medium text-gray-700', isArchived && 'opacity-50')}
    >
      {translated}
    </Text>
  );
}

function StatusBadge({ status }: { status: string }) {
  const { t } = useCommonTranslation();

  const getStatusConfig = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'INACTIVE':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          translatedStatus: t('vehicleStatus.inaktiv'),
        };
      case 'ACTIVE':
        return {
          color: 'success' as const,
          className: '',
          textClass: 'text-green-dark',
          translatedStatus: t('vehicleStatus.aktiv'),
        };
      case 'DAMAGED':
        return {
          color: 'danger' as const,
          className: '',
          textClass: 'text-red-dark',
          translatedStatus: t('vehicleStatus.beschadigt'),
        };
      case 'IN_MAINTENANCE':
        return {
          color: 'warning' as const,
          className: '',
          textClass: 'text-orange-dark',
          translatedStatus: t('vehicleStatus.inWartung'),
        };
      case 'RESERVED':
        return {
          color: 'info' as const,
          className: '',
          textClass: 'text-blue-dark',
          translatedStatus: t('vehicleStatus.reserviert'),
        };
      case 'ARCHIVED':
        return {
          color: undefined,
          className: 'bg-gray-400',
          textClass: 'text-gray-600',
          translatedStatus: t('vehicleStatus.archived'),
        };
      default:
        return {
          color: 'warning' as const,
          className: '',
          textClass: 'text-orange-dark',
          translatedStatus: status,
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className="flex items-center">
      <Badge renderAsDot color={config.color} className={config.className} />
      <Text className={`ms-2 font-medium ${config.textClass}`}>
        {config.translatedStatus}
      </Text>
    </div>
  );
}

function GetStatusBadge(status: string) {
  switch (status.toLowerCase()) {
    case 'neu':
      return (
        <Badge
          color="success"
          variant="outline"
          size="sm"
          className={cn(
            'ml-2 border border-green bg-opacity-50 px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider text-green-900',
            'bg-opacity-40 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100'
          )}
        >
          {status}
        </Badge>
      );
    default:
      return (
        <Badge
          color="danger"
          variant="flat"
          size="sm"
          className={cn(
            'ml-2 border border-red px-2 py-0.5 font-lexend text-xs font-normal capitalize tracking-wider',
            'bg-opacity-40 text-gray-0 text-opacity-90 backdrop-blur group-hover:bg-opacity-100 group-hover:text-opacity-100',
            'bg-opacity-50'
          )}
        >
          {status}
        </Badge>
      );
  }
}

// Motorcycle classes
const MOTORCYCLE_CLASSES = new Set(['A', 'A1', 'A2', 'AM', 'MO', 'B196']);
// Truck classes
const TRUCK_CLASSES = new Set(['C', 'C1', 'CE', 'C1E', 'GQC']);
// Bus classes
const BUS_CLASSES = new Set(['D', 'D1', 'DE', 'D1E', 'GWD']);
// Tractor/Agricultural classes
const TRACTOR_CLASSES = new Set(['L', 'T']);

/**
 * Returns the appropriate vehicle icon based on vehicle_type or assigned classes.
 */
function getVehicleIcon(row: TVehicle) {
  const iconClass = 'h-8 w-8';
  const type = row.vehicle_type?.toLowerCase();

  // Match by vehicle_type first
  if (type === 'motorcycle') {
    return <PiMotorcycle className={iconClass} />;
  }
  if (type === 'truck') {
    return <PiTruck className={iconClass} />;
  }
  if (type === 'van') {
    // Check if it's a bus-type van (has bus classes) or a regular van
    const classNames = row.classes?.map((c: any) => c.name) ?? [];
    if (classNames.some((n: string) => BUS_CLASSES.has(n))) {
      return <PiBus className={iconClass} />;
    }
    return <PiVan className={iconClass} />;
  }

  // Fallback: infer from assigned classes
  const classNames = row.classes?.map((c: any) => c.name) ?? [];

  if (classNames.some((n: string) => MOTORCYCLE_CLASSES.has(n))) {
    return <PiMotorcycle className={iconClass} />;
  }
  if (classNames.some((n: string) => TRUCK_CLASSES.has(n))) {
    return <PiTruck className={iconClass} />;
  }
  if (classNames.some((n: string) => BUS_CLASSES.has(n))) {
    return <PiBus className={iconClass} />;
  }
  if (classNames.some((n: string) => TRACTOR_CLASSES.has(n))) {
    return <GiFarmTractor className={iconClass} />;
  }

  // Default: car
  return <IoCarSport className={iconClass} />;
}

/**
 * Returns expiry warning info based on how close a date is to expiring.
 * null = no warning, otherwise returns color + urgency level.
 */
function getExpiryWarning(
  dateStr: string | null | undefined,
  t: CommonTranslationFn
): { color: string; label: string } | null {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { color: 'text-red-600', label: t('vehicleAlerts.expired' as any) };
  }
  if (diffDays <= 7) {
    return {
      color: 'text-red-500',
      label: (t as any)('vehicleAlerts.expiresInDays', { days: diffDays }),
    };
  }
  if (diffDays <= 14) {
    return {
      color: 'text-orange-500',
      label: (t as any)('vehicleAlerts.expiresInDays', { days: diffDays }),
    };
  }
  if (diffDays <= 30) {
    return {
      color: 'text-yellow-600',
      label: (t as any)('vehicleAlerts.expiresInDays', { days: diffDays }),
    };
  }
  return null;
}

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onViewVehicle?: (vehicle: TVehicle) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  t: CommonTranslationFn;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (vehicle: TVehicle) => void;
  onArchiveItem?: (vehicle: TVehicle) => void;
  onRestoreItem?: (vehicle: TVehicle) => void;
  onStatusChange?: (vehicle: TVehicle, newStatus: string) => void;
  onUpdate?: (vehicle: TVehicle) => void;
};

// getColumns must be a plain function, not a hook!
export const getColumns = ({
  data,
  checkedItems,
  onDeleteItem,
  handleSelectAll,
  onChecked,
  onArchiveItem,
  onHeaderCellClick,
  onRestoreItem,
  t,
  ...props
}: Columns) => {
  return [
    {
      title: (
        <div className="ps-2">
          <CheckboxComponent
            label={t('selectAll')}
            aria-label={(t as any)('accessibility.selectAllVehicles')}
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
      fixed: 'left',
      render: (_: any, row: any) => (
        <div className="inline-flex ps-2">
          <CheckboxComponent
            className="cursor-pointer"
            aria-label={(t as any)('accessibility.selectVehicle', { name: row.name })}
            checked={checkedItems.includes(row.id)}
            value={checkedItems.includes(row.id)}
            {...(onChecked && { onChange: () => onChecked(row.id) })}
          />
        </div>
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.name')} />,
      dataIndex: 'name',
      key: 'name',
      width: 390,

      render: (_: string, row: TVehicle) => (
        <AvatarCard
          src={getVehicleIcon(row)}
          name={row.name}
          description={`ID: ${row.id}`}
          className={cn(row.archived_at && 'opacity-50')}
          // Render badge if created within the last 48 hours
          badge={
            new Date(row.created_at) >
              new Date(Date.now() - 72 * 60 * 60 * 1000) &&
            GetStatusBadge('Neu')
          }
        />
      ),
    },
    {
      title: (
        <HeaderCell title={t('forms.labels.licensePlate')} sortable={false} />
      ),
      dataIndex: 'license_plate',
      key: 'license_plate',
      width: 150,
      render: (value: string, row: TVehicle) => (
        <Text
          className={cn(
            'font-medium text-gray-700',
            row.archived_at && 'opacity-50'
          )}
        >
          {value}
        </Text>
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.class')} sortable={false} />,
      dataIndex: 'classes',
      key: 'classes',
      width: 180,
      render: (value: any[], row: TVehicle) => {
        if (!value || value.length === 0) {
          return (
            <Text
              className={cn(
                'font-medium text-gray-400',
                row.archived_at && 'opacity-50'
              )}
            >
              -
            </Text>
          );
        }

        const classNames = value.map((item: any) => item.name);
        const displayClasses = classNames.slice(0, 2);
        const remainingCount = classNames.length - 2;
        const allClassesText = classNames.join(', ');

        return (
          <div className="flex items-center gap-1.5">
            <Text
              className={cn(
                'font-medium text-gray-700',
                row.archived_at && 'opacity-50'
              )}
            >
              {displayClasses.join(', ')}
            </Text>
            {remainingCount > 0 && (
              <Tooltip
                size="sm"
                content={() => (
                  <div className="max-w-xs">
                    <Text className="text-xs font-medium">
                      {allClassesText}
                    </Text>
                  </div>
                )}
                placement="top"
                color="invert"
              >
                <span>
                  <Badge
                    variant="flat"
                    size="sm"
                    className={cn(
                      'cursor-help',
                      row.archived_at && 'opacity-50'
                    )}
                  >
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
      title: <HeaderCell title={t('forms.labels.instructor')} />,
      dataIndex: 'driving_instructors',
      key: 'driving_instructors',
      width: 250,
      render: (value: any[], row: TVehicle) => {
        if (!value || value.length === 0) {
          return (
            <Text
              className={cn(
                'font-medium text-gray-400',
                row.archived_at && 'opacity-50'
              )}
            >
              -
            </Text>
          );
        }

        const instructorNames = value.map((item: any) => item.last_name);
        const displayInstructors = instructorNames.slice(0, 2);
        const remainingCount = instructorNames.length - 2;
        const allInstructorsText = instructorNames.join(', ');

        return (
          <div className="flex items-center gap-1.5">
            <Text
              className={cn(
                'font-medium text-gray-700',
                row.archived_at && 'opacity-50'
              )}
            >
              {displayInstructors.join(', ')}
            </Text>
            {remainingCount > 0 && (
              <Tooltip
                size="sm"
                content={() => (
                  <div className="max-w-xs">
                    <Text className="text-xs font-medium ">
                      {allInstructorsText}
                    </Text>
                  </div>
                )}
                placement="top"
                color="invert"
              >
                <span>
                  <Badge
                    variant="flat"
                    size="sm"
                    className={cn(
                      'cursor-help',
                      row.archived_at && 'opacity-50'
                    )}
                  >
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
      title: <HeaderCell title={t('forms.labels.transmission')} sortable />,
      dataIndex: 'transmission',
      onHeaderCell: () => onHeaderCellClick('transmission'),
      key: 'transmission',
      width: 130,
      render: (value: string, row: TVehicle) => (
        <TransmissionCell value={value} isArchived={!!row.archived_at} />
      ),
    },
    {
      title: <HeaderCell title={t('forms.labels.currentMileage')} sortable />,
      dataIndex: 'current_millage',
      onHeaderCell: () => onHeaderCellClick('current_millage'),
      key: 'current_millage',
      width: 180,
      render: (value: string, row: TVehicle) => (
        <Text
          className={cn(
            'font-medium text-gray-700',
            row.archived_at && 'opacity-50'
          )}
        >
          {value ? `${Number(value).toLocaleString('de-DE')} km` : '-'}
        </Text>
      ),
    },
    {
      title: (
        <HeaderCell title={t('forms.labels.insuranceExpiry' as any)} sortable={false} />
      ),
      dataIndex: 'insurance_expiry',
      key: 'insurance_expiry',
      width: 180,
      render: (value: string, row: TVehicle) => {
        const warning = getExpiryWarning(value, t);
        const dateStr = value
          ? new Date(value).toLocaleDateString('de-DE')
          : '-';
        return (
          <div
            className={cn(
              'flex items-center gap-1.5',
              row.archived_at && 'opacity-50'
            )}
          >
            <Text className={cn('font-medium text-gray-700', warning?.color)}>
              {dateStr}
            </Text>
            {warning && (
              <Tooltip
                size="sm"
                content={() => (
                  <Text className="text-xs">{warning.label}</Text>
                )}
                placement="top"
                color="invert"
              >
                <span role="img" aria-label={(t as any)('accessibility.insuranceExpiryWarning')}>
                  <PiWarningCircleBold
                    className={cn('h-4 w-4', warning.color)}
                  />
                </span>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: (
        <HeaderCell title={t('forms.labels.nextInspection' as any)} sortable={false} />
      ),
      dataIndex: 'next_inspection_date',
      key: 'next_inspection_date',
      width: 180,
      render: (value: string, row: TVehicle) => {
        const warning = getExpiryWarning(value, t);
        const dateStr = value
          ? new Date(value).toLocaleDateString('de-DE')
          : '-';
        return (
          <div
            className={cn(
              'flex items-center gap-1.5',
              row.archived_at && 'opacity-50'
            )}
          >
            <Text className={cn('font-medium text-gray-700', warning?.color)}>
              {dateStr}
            </Text>
            {warning && (
              <Tooltip
                size="sm"
                content={() => (
                  <Text className="text-xs">{warning.label}</Text>
                )}
                placement="top"
                color="invert"
              >
                <span role="img" aria-label={(t as any)('accessibility.inspectionDueWarning')}>
                  <PiWarningCircleBold
                    className={cn('h-4 w-4', warning.color)}
                  />
                </span>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: <HeaderCell title={t('forms.labels.status')} sortable />,
      dataIndex: 'status',
      onHeaderCell: () => onHeaderCellClick('status'),
      key: 'status',
      width: 160,
      render: (value: string) => <StatusBadge status={value} />,
    },
    {
      title: <></>,
      dataIndex: 'action',
      key: 'action',
      width: 160,
      fixed: 'right',
      render: (_: string, row: TVehicle) => {
        // Build status action items - only if user has update permission and vehicle is not archived
        const statusItems =
          props.onStatusChange && row.status !== 'ARCHIVED'
            ? [
                {
                  title: t('vehicleStatus.aktiv'),
                  description: t('vehicleStatus.setAsActive'),
                  startContent: (
                    <MdCheckCircle className="pointer-events-none h-5 w-5 flex-shrink-0 text-success" />
                  ),
                  onClick: () => props.onStatusChange!(row, 'ACTIVE'),
                  color: 'success' as const,
                },
                {
                  title: t('vehicleStatus.inWartung'),
                  description: t('vehicleStatus.setAsInMaintenance'),
                  startContent: (
                    <MdBuild className="pointer-events-none h-5 w-5 flex-shrink-0 text-warning" />
                  ),
                  onClick: () => props.onStatusChange!(row, 'IN_MAINTENANCE'),
                  color: 'warning' as const,
                },
                {
                  title: t('vehicleStatus.beschadigt'),
                  description: t('vehicleStatus.setAsDamaged'),
                  startContent: (
                    <MdOutlineWarning className="pointer-events-none h-5 w-5 flex-shrink-0 text-danger" />
                  ),
                  onClick: () => props.onStatusChange!(row, 'DAMAGED'),
                  color: 'danger' as const,
                },
                {
                  title: t('vehicleStatus.inaktiv'),
                  description: t('vehicleStatus.setAsInactive'),
                  startContent: (
                    <MdCheckCircle className="pointer-events-none h-5 w-5 flex-shrink-0 text-default-500" />
                  ),
                  onClick: () => props.onStatusChange!(row, 'INACTIVE'),
                  color: 'default' as const,
                },
                {
                  title: t('vehicleStatus.reserviert'),
                  description: t('vehicleStatus.setAsReserved'),
                  startContent: (
                    <MdCheckCircle className="pointer-events-none h-5 w-5 flex-shrink-0 text-primary" />
                  ),
                  onClick: () => props.onStatusChange!(row, 'RESERVED'),
                  color: 'primary' as const,
                },
              ].filter(
                (item) =>
                  !item.title.includes(
                    row.status === 'ACTIVE'
                      ? t('vehicleStatus.aktiv')
                      : row.status === 'IN_MAINTENANCE'
                      ? t('vehicleStatus.inWartung')
                      : row.status === 'DAMAGED'
                      ? t('vehicleStatus.beschadigt')
                      : row.status === 'INACTIVE'
                      ? t('vehicleStatus.inaktiv')
                      : row.status === 'RESERVED'
                      ? t('vehicleStatus.reserviert')
                      : ''
                  )
              )
            : [];

        // Build danger zone items conditionally
        const dangerItems = [
          // Archive/Restore - only if user has update permission
          ...(onArchiveItem || onRestoreItem
            ? [
                {
                  onClick: () =>
                    row.status !== 'ARCHIVED'
                      ? onArchiveItem?.(row)
                      : onRestoreItem?.(row),
                  color: 'warning' as const,
                  title:
                    row.status !== 'ARCHIVED'
                      ? t('table.columns.archive')
                      : t('table.columns.restore'),
                  description:
                    row.status !== 'ARCHIVED'
                      ? t('table.columns.archiveVehicle')
                      : t('table.columns.restoreVehicle'),
                  startContent:
                    row.status !== 'ARCHIVED' ? (
                      <PiArchiveBoxLight className="pointer-events-none h-5 w-5 flex-shrink-0 text-warning" />
                    ) : (
                      <MdSettingsBackupRestore className="pointer-events-none h-5 w-5 flex-shrink-0 text-warning" />
                    ),
                },
              ]
            : []),
          // Delete - only if user has delete permission
          ...(onDeleteItem
            ? [
                {
                  onClick: () => onDeleteItem(row),
                  color: 'danger' as const,
                  title: t('table.columns.delete'),
                  description: t('table.columns.deleteVehicle'),
                  startContent: (
                    <TrashIcon className="pointer-events-none h-5 w-5 flex-shrink-0 text-danger" />
                  ),
                },
              ]
            : []),
        ];

        // Build sections - only include sections with items
        const sections = [
          ...(statusItems.length > 0
            ? [
                {
                  title: t('table.columns.statusActions'),
                  dropdownItems: statusItems,
                },
              ]
            : []),
          ...(dangerItems.length > 0
            ? [
                {
                  title: t('table.columns.dangerZone'),
                  dropdownItems: dangerItems,
                },
              ]
            : []),
        ];

        return (
          <div className="flex items-center justify-end gap-3 pe-3">
            {/* View button - only show if user has read permission */}
            {props.onViewVehicle && (
              <Tooltip
                size="sm"
                content={() => t('table.actions.view')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  onClick={() => props.onViewVehicle!(row)}
                  tag="span"
                  size="sm"
                  variant="outline"
                  aria-label={(t as any)('accessibility.viewVehicle', { name: row.name })}
                  className="cursor-pointer hover:!border-primary hover:text-primary"
                >
                  <HiOutlineEye className="h-4 w-4 opacity-60" />
                </ActionIcon>
              </Tooltip>
            )}
            {/* Edit button - only show if user has update permission */}
            {row.status !== 'ARCHIVED' && props.onUpdate && (
              <Tooltip
                size="sm"
                content={() => t('tooltips.editVehicle')}
                placement="top"
                color="invert"
              >
                <ActionIcon
                  onClick={() => props.onUpdate!(row)}
                  tag="span"
                  size="sm"
                  variant="outline"
                  aria-label={(t as any)('accessibility.editVehicle', { name: row.name })}
                  className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
                >
                  <PencilIcon className="h-4 w-4" />
                </ActionIcon>
              </Tooltip>
            )}
            {/* Dropdown menu - only show if there are any sections with items */}
            {sections.length > 0 && (
              <DropdownMenuComponent
                button={
                  <Tooltip
                    size="sm"
                    content={() => t('table.columns.actions')}
                    placement="top"
                    color="invert"
                  >
                    <ActionIcon
                      tag="span"
                      size="sm"
                      variant="outline"
                      aria-label={(t as any)('accessibility.vehicleActions', { name: row.name })}
                      className="cursor-pointer hover:!border-gray-900 hover:text-gray-700"
                    >
                      <HiDotsVertical className="h-4 w-4 opacity-60" />
                    </ActionIcon>
                  </Tooltip>
                }
                section={sections}
              />
            )}
          </div>
        );
      },
    },
  ];
};
