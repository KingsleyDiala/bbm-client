'use client';

import { Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Tooltip } from '@/components/ui/tooltip';
import { HeaderCell } from '@/components/ui/table';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import AvatarCard from '@/components/ui/avatar-card';
import { FcMoneyTransfer } from 'react-icons/fc';
import cn from '@/utils/class-names';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import DropdownMenuComponent, {
  IDropdownItems,
  IDropdownSection,
} from '@/components/ui/dropdown-menu';
import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { IoArchiveOutline } from 'react-icons/io5';
import { MdContentCopy, MdSettingsBackupRestore } from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { RiMoneyEuroBoxLine } from 'react-icons/ri';
import { PiMoney } from 'react-icons/pi';

// Status constants matching DB values (German)
const BENEFACTOR_STATUS = {
  ACTIVE: 'Aktiv',
  DRAFT: 'Entwurf',
  ARCHIVED: 'Archiviert',
  INACTIVE: 'Inaktiv',
} as const;
/**
 * Map raw DB status values to translation key suffix and badge color
 */
function getStatusBadge(
  status: string,
  t: (key: string, values?: Record<string, string | number>) => string
) {
  const lower = status?.toLowerCase();

  // Map DB value to translation key
  const statusKeyMap: Record<string, string> = {
    aktiv: 'active',
    active: 'active',
    entwurf: 'draft',
    draft: 'draft',
    inaktiv: 'inactive',
    inactive: 'inactive',
    archiviert: 'archived',
    archived: 'archived',
  };

  const key = statusKeyMap[lower];
  const displayLabel = key ? t(`benefactorTable.status.${key}`) : status;

  switch (lower) {
    case 'aktiv':
    case 'active':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'entwurf':
    case 'draft':
      return (
        <div className="flex items-center">
          <Badge color="warning" renderAsDot />
          <Text className="ms-2 font-medium text-orange-dark">
            {displayLabel}
          </Text>
        </div>
      );
    case 'inaktiv':
    case 'inactive':
      return (
        <div className="flex items-center">
          <Badge color="danger" renderAsDot />
          <Text className="ms-2 font-medium text-red-dark">{displayLabel}</Text>
        </div>
      );
    case 'archiviert':
    case 'archived':
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{displayLabel}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="ms-2 font-medium text-gray-600">{displayLabel}</Text>
        </div>
      );
  }
}

function getBalanceBadge(value: string, withoutColor?: boolean) {
  // Round the amount to 2 decimal places
  const numericAmount = parseFloat(value);
  const amount = numericAmount.toFixed(2);

  switch (numericAmount > 0 ? 'plus' : numericAmount < 0 ? 'overdue' : 'paid') {
    case 'plus':
      return (
        <div className="flex items-center">
          <Text
            className={cn(
              'ms-2 font-medium',
              !withoutColor && 'text-green-dark'
            )}
          >
            € {amount}
          </Text>
        </div>
      );
    case 'overdue':
      return (
        <div className="flex items-center">
          <Text
            className={cn('ms-2 font-medium', !withoutColor && 'text-red-dark')}
          >
            € {amount}
          </Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Text className={cn('ms-2 font-medium text-gray-700')}>
            € {amount}
          </Text>
        </div>
      );
  }
}

type SortConfig = {
  key: string;
  direction: 'asc' | 'desc';
};

type Columns = {
  data: TBenefactor[];
  sortConfig?: SortConfig;
  handleSelectAll: () => void;
  checkedItems: string[];
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onCopy: (id: string) => void;
  onViewBenefactor: (benefactor: TBenefactor) => void;
  // Action handlers - optional to support permission-based hiding
  onDeleteItem?: (id: string) => void;
  onArchiveItem?: (id: string) => void;
  onRestoreItem?: (id: string) => void;
  onUpdate?: (benefactor: TBenefactor) => void;
  onEditCreditLimit?: (benefactor: TBenefactor) => void;
  onPaymentCollection?: (benefactor: TBenefactor) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
};

const iconClasses =
  'text-xl text-default-500 pointer-events-none flex-shrink-0';

export const getColumns = ({
  data,
  checkedItems,
  handleSelectAll,
  onChecked,
  onHeaderCellClick,
  onCopy,
  onViewBenefactor,
  onDeleteItem,
  onArchiveItem,
  onRestoreItem,
  onUpdate,
  onEditCreditLimit,
  onPaymentCollection,
  t,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={t('benefactorTable.columns.selectAll')}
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
    render: (_: unknown, row: TBenefactor) => (
      <div
        className={cn('inline-flex ps-2', { 'opacity-40': !!row.archived_at })}
      >
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          {...(onChecked && { onChange: () => onChecked(row.id) })}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('benefactorTable.columns.name')} />,
    dataIndex: 'name',
    key: 'name',
    width: 350,

    render: (_: string, row: TBenefactor) => (
      <AvatarCard
        src={<FcMoneyTransfer className="h-8 w-8" />}
        name={row.name}
        description={`${row.email}`}
        className={cn({ 'opacity-40': !!row.archived_at })}
      />
    ),
  },
  {
    title: (
      <HeaderCell title={t('benefactorTable.columns.email')} sortable={false} />
    ),
    dataIndex: 'email',
    key: 'email',
    width: 300,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700', {
          'opacity-40': !!row.archived_at,
        })}
      >
        {value}
      </Text>
    ),
  },
  {
    title: (
      <HeaderCell title={t('benefactorTable.columns.phone')} sortable={false} />
    ),
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700', {
          'opacity-40': !!row.archived_at,
        })}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={t('benefactorTable.columns.status')} />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getStatusBadge(value, t)}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('benefactorTable.columns.toPay')} sortable />,
    dataIndex: 'to_pay',
    onHeaderCell: () => onHeaderCellClick('to_pay'),
    key: 'to_pay',
    width: 120,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(value, true)}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('benefactorTable.columns.paid')} sortable />,
    dataIndex: 'total',
    onHeaderCell: () => onHeaderCellClick('total'),
    key: 'total',
    width: 120,
    render: (_: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge((row.total ?? 0).toString(), true)}
      </div>
    ),
  },
  {
    title: <HeaderCell title={t('benefactorTable.columns.balance')} sortable />,
    dataIndex: 'balance',
    onHeaderCell: () => onHeaderCellClick('balance'),
    key: 'balance',
    width: 100,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(value)}
      </div>
    ),
  },
  {},
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 110,
    fixed: 'right',
    render: (_: string, row: TBenefactor) => {
      // Build action items based on permissions
      const actionItems: IDropdownItems[] = [];

      // Edit - only if handler provided and not archived
      if (onUpdate && row.status !== BENEFACTOR_STATUS.ARCHIVED) {
        actionItems.push({
          title: t('benefactorTable.actions.edit'),
          description: t('benefactorTable.actions.editDesc'),
          startContent: <LuPencil className={cn(iconClasses)} />,
          onClick: () => onUpdate(row),
          color: 'primary',
        });
      }

      // Payment Collection - only if handler provided and not archived
      if (onPaymentCollection && row.status !== BENEFACTOR_STATUS.ARCHIVED) {
        actionItems.push({
          title: t('benefactorTable.actions.payment'),
          description: t('benefactorTable.actions.paymentDesc'),
          startContent: <PiMoney className={cn(iconClasses, 'h-6 w-6')} />,
          onClick: () => onPaymentCollection(row),
          color: 'primary',
        });
      }

      // Edit credit limit - only if handler provided and not archived
      if (onEditCreditLimit && row.status !== BENEFACTOR_STATUS.ARCHIVED) {
        actionItems.push({
          title: t('benefactorTable.actions.creditLimit'),
          description: t('benefactorTable.actions.creditLimitDesc'),
          startContent: (
            <RiMoneyEuroBoxLine className={cn(iconClasses, 'h-6 w-6')} />
          ),
          onClick: () => onEditCreditLimit(row),
          color: 'primary',
        });
      }

      // Copy ID - always available (read permission)
      actionItems.push({
        title: t('benefactorTable.actions.copyId'),
        description: t('benefactorTable.actions.copyIdDesc'),
        startContent: <MdContentCopy className={`${iconClasses}`} />,
        onClick: () => onCopy && onCopy(row.id),
        color: 'primary',
      });

      // Archive/Restore - only if handlers provided (permission check)
      if (onArchiveItem && onRestoreItem) {
        actionItems.push({
          onClick: () =>
            row.status === BENEFACTOR_STATUS.ARCHIVED
              ? onRestoreItem(row.id)
              : onArchiveItem(row.id),
          color: 'warning',
          className: 'text-warning',
          descriptionClassName: 'text-warning',
          title:
            row.status !== BENEFACTOR_STATUS.ARCHIVED
              ? t('benefactorTable.actions.archive')
              : t('benefactorTable.actions.restore'),
          description:
            row.status === BENEFACTOR_STATUS.ARCHIVED
              ? t('benefactorTable.actions.restoreDesc', { id: row.id })
              : t('benefactorTable.actions.archiveDesc', { id: row.id }),
          startContent:
            row.status !== BENEFACTOR_STATUS.ARCHIVED ? (
              <IoArchiveOutline className={cn(iconClasses, 'text-warning')} />
            ) : (
              <MdSettingsBackupRestore
                className={cn(iconClasses, 'text-warning')}
              />
            ),
        });
      }

      // Build danger zone items
      const dangerItems: IDropdownItems[] = [];
      if (onDeleteItem) {
        dangerItems.push({
          title: t('benefactorTable.actions.delete'),
          description: t('benefactorTable.actions.deleteDesc', { id: row.id }),
          startContent: (
            <DeleteIcon className={cn(iconClasses, 'text-danger')} />
          ),
          onClick: () => onDeleteItem(row.id),
          className: 'text-danger',
          descriptionClassName: 'text-danger',
          color: 'danger',
        });
      }

      // Build sections
      const sections: IDropdownSection[] = [
        {
          title: t('benefactorTable.actions.actions'),
          dropdownItems: actionItems,
        },
      ];

      if (dangerItems.length > 0) {
        sections.push({
          title: t('benefactorTable.actions.dangerZone'),
          dropdownItems: dangerItems,
        });
      }

      return (
        <div className="flex items-center justify-end gap-3 pe-3">
          <Tooltip
            size="sm"
            content={() => t('benefactorTable.actions.view')}
            placement="top"
            color="invert"
          >
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className=" cursor-pointer hover:!border-primary hover:text-primary"
              onClick={() => onViewBenefactor(row)}
            >
              <HiOutlineEye className="h-4 w-4 opacity-60" />
            </ActionIcon>
          </Tooltip>
          <DropdownMenuComponent
            className="max-w-[400px]"
            button={
              <Tooltip
                size="sm"
                content={() => t('benefactorTable.actions.actions')}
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
