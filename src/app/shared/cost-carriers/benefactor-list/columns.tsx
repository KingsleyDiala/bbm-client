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
import DropdownMenuComponent from '@/components/ui/dropdown-menu';
import { HiDotsVertical, HiOutlineEye } from 'react-icons/hi';
import { LuPencil } from 'react-icons/lu';
import { IoArchiveOutline } from 'react-icons/io5';
import { MdContentCopy, MdSettingsBackupRestore } from 'react-icons/md';
import DeleteIcon from '@/components/icons/delete';
import { RiMoneyEuroBoxLine } from 'react-icons/ri';
import { PiMoney } from 'react-icons/pi';

function getStatusBadge(status: string) {
  switch (status?.toLowerCase()) {
    case 'aktiv':
      return (
        <div className="flex items-center">
          <Badge color="success" renderAsDot />
          <Text className="ms-2 font-medium text-green-dark">{status}</Text>
        </div>
      );
    default:
      return (
        <div className="flex items-center">
          <Badge renderAsDot className="bg-gray-400" />
          <Text className="text-gray 600 ms-2 font-medium">{status}</Text>
        </div>
      );
  }
}

function getBalanceBadge(value: string, withoutColor?: boolean) {
  // Round the amount to 2 decimal places
  const amount: any = parseFloat(value).toFixed(2);

  switch (amount > 0 ? 'plus' : amount < 0 ? 'overdue' : 'paid') {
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

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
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
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          label={'Alle wählen'}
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
    render: (_: any, row: TBenefactor) => (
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
    title: <HeaderCell title="Bezeichnung" />,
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
    title: <HeaderCell title="E-Mail" sortable={false} />,
    dataIndex: 'email',
    key: 'email',
    width: 300,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700 dark:text-gray-600', {
          'opacity-40': !!row.archived_at,
        })}
      >
        {value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Telefon" sortable={false} />,
    dataIndex: 'telephone',
    key: 'telephone',
    width: 150,
    render: (value: string, row: TBenefactor) => (
      <Text
        className={cn('font-medium text-gray-700 dark:text-gray-600', {
          'opacity-40': !!row.archived_at,
        })}
      >
        +{value}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Status" />,
    dataIndex: 'status',
    key: 'status',
    width: 100,
    render: (value: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getStatusBadge(value)}
      </div>
    ),
  },
  {
    title: <HeaderCell title="Zu zahlen" sortable />,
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
    title: <HeaderCell title="Gezahlt" sortable />,
    dataIndex: 'total',
    onHeaderCell: () => onHeaderCellClick('total'),
    key: 'total',
    width: 120,
    render: (_: string, row: TBenefactor) => (
      <div className={cn({ 'opacity-40': !!row.archived_at })}>
        {getBalanceBadge(row.total.toString(), true)}
      </div>
    ),
  },
  {
    title: <HeaderCell title="Saldo" sortable />,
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
      const actionItems: any[] = [];

      // Edit - only if handler provided (permission check)
      if (onUpdate) {
        actionItems.push({
          title: 'Bearbeiten',
          description: 'Schülerinformationen aktualisieren',
          startContent: <LuPencil className={cn(iconClasses)} />,
          onClick: () => onUpdate(row),
          color: 'primary',
        });
      }

      // Payment Collection - only if handler provided (permission check)
      if (onPaymentCollection) {
        actionItems.push({
          title: 'Zahlung',
          description: 'Zahlung vom Kostenträger einziehen',
          startContent: <PiMoney className={cn(iconClasses, 'h-6 w-6')} />,
          onClick: () => onPaymentCollection(row),
          color: 'primary',
        });
      }

      // Edit credit limit - only if handler provided (permission check)
      if (onEditCreditLimit) {
        actionItems.push({
          title: 'Kreditlimit',
          description: 'Kreditlimit anpassen',
          startContent: (
            <RiMoneyEuroBoxLine className={cn(iconClasses, 'h-6 w-6')} />
          ),
          onClick: () => onEditCreditLimit(row),
          color: 'primary',
        });
      }

      // Copy ID - always available (read permission)
      actionItems.push({
        title: 'ID kopieren',
        description: 'Schüler-ID kopieren',
        startContent: <MdContentCopy className={`${iconClasses}`} />,
        onClick: () => onCopy && onCopy(row.id),
        color: 'primary',
      });

      // Archive/Restore - only if handlers provided (permission check)
      if (onArchiveItem && onRestoreItem) {
        actionItems.push({
          onClick: () =>
            row.status === 'ARCHIVIERT'
              ? onRestoreItem(row.id)
              : onArchiveItem(row.id),
          color: 'warning',
          className: 'text-warning',
          descriptionClassName: 'text-warning',
          title:
            row.status !== 'ARCHIVIERT' ? 'Archivieren' : 'Wiederherstellen',
          description:
            row.status === 'ARCHIVIERT'
              ? `Kostenträger (${row.id}) wird wiederhergestellt.`
              : `Kostenträger (${row.id}) wird archiviert.`,
          startContent:
            row.status !== 'ARCHIVIERT' ? (
              <IoArchiveOutline className={cn(iconClasses, 'text-warning')} />
            ) : (
              <MdSettingsBackupRestore
                className={cn(iconClasses, 'text-warning')}
              />
            ),
        });
      }

      // Build danger zone items
      const dangerItems: any[] = [];
      if (onDeleteItem) {
        dangerItems.push({
          title: 'Löschen',
          description: `Der Kostenträger (${row.id}) wird gelöscht.`,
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
      const sections: any[] = [
        {
          title: 'Aktionen',
          dropdownItems: actionItems,
        },
      ];

      if (dangerItems.length > 0) {
        sections.push({
          title: 'Gefahrenzone',
          dropdownItems: dangerItems,
        });
      }

      return (
        <div className="flex items-center justify-end gap-3 pe-3">
          <Tooltip
            size="sm"
            content={() => 'Ansehen'}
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
                content={() => 'Aktionen'}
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
