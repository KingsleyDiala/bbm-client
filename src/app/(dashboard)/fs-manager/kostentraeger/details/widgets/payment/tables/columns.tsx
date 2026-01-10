'use client';

import { HeaderCell } from '@/components/ui/table';
import { Text } from '@/components/ui/text';
import DateCell from '@/components/ui/date-cell';
import {
  CreditTransactionType,
  TCreditTransaction,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { parseISO } from 'date-fns';
import DropdownMenuComponent from '@/components/ui/dropdown-menu';
import { ActionIcon, Tooltip } from 'rizzui';
import { HiDotsVertical } from 'react-icons/hi';
import { FaRegFilePdf } from 'react-icons/fa6';
import { IoTrashOutline } from 'react-icons/io5';
import { LuPencil } from 'react-icons/lu';
import { PiCopySimpleLight } from 'react-icons/pi';

import { type CommonKeys } from '@/types/i18n';

interface Columns {
  data: TCreditTransaction[];
  sortConfig?: any;
  onDeleteItem: (transaction_id: string, student_id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onCopy: (id: string) => void;
  onEdit: (data: TCreditTransaction) => void;
  onInvoicePdfView: (id: TCreditTransaction) => void;
  t: (key: CommonKeys, options?: any) => string;
}

function getPaymentType(type: CreditTransactionType): string {
  switch (type) {
    case CreditTransactionType.TOP_UP:
      return 'AUFLADEN';

    case CreditTransactionType.ADJUSTMENT:
      return 'ANPASSUNG';

    case CreditTransactionType.DEDUCTION:
      return 'ABZUG';

    default:
      return '';
  }
}

const formatNumber = (num: number): string =>
  Number.isInteger(num) ? `${num},00` : num.toString().replace('.', ',');

export const getColumns = ({
  sortConfig,
  onDeleteItem,
  onHeaderCellClick,
  onCopy,
  onEdit,
  onInvoicePdfView,
  t,
}: Columns) => [
  {
    title: <HeaderCell title="Betreff" />,
    dataIndex: 'description',
    key: 'description',
    width: 150,
    render: (value: string) => (
      <Text className="font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Datum"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'date'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('date'),
    dataIndex: 'date',
    key: 'date',
    width: 150,
    render: (_: Date, row: TCreditTransaction) => {
      return row.date ? <DateCell hideTime date={parseISO(row.date)} /> : null;
    },
  },
  {
    title: (
      <HeaderCell
        title="Betrag"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'amount'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('amount'),
    dataIndex: 'amount',
    key: 'amount',
    width: 150,
    render: (value: string) => {
      return value !== undefined ? (
        <Text className="font-medium text-gray-700">
          € {value ? formatNumber(JSON.parse(value) as number) : '0,00'}
        </Text>
      ) : (
        <Text className="font-medium text-gray-700">--</Text>
      );
    },
  },
  {
    title: (
      <HeaderCell
        sortable
        title="Zahlungsart"
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'type'
        }
      />
    ),
    dataIndex: 'type',
    key: 'type',
    width: 150,
    onHeaderCell: () => onHeaderCellClick('type'),
    render: (_: string, row: TCreditTransaction) => (
      <Text className="font-medium text-gray-700">
        {getPaymentType(row.type)}
      </Text>
    ),
  },
  {
    title: <HeaderCell title="Aktion" />,
    dataIndex: 'action',
    key: 'action',
    width: 50,
    render: (_: string, row: TCreditTransaction) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <DropdownMenuComponent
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
          section={[
            {
              title: 'Aktionen',
              dropdownItems: [
                {
                  title: 'Bearbeiten',
                  description: 'Zahlungsdetails aktualisieren',
                  startContent: <LuPencil size={20} />,
                  color: 'primary',
                  onClick: () => onEdit(row),
                },
                {
                  title: 'Rechnung',
                  description: 'Rechnung für die Zahlung anzeigen',
                  startContent: <FaRegFilePdf size={25} />,
                  color: 'primary',
                  onClick: () => row.invoice_id && onInvoicePdfView(row),
                },
                {
                  title: 'ID kopieren',
                  description: 'Zahlungs-ID kopieren',
                  startContent: <PiCopySimpleLight size={25} />,
                  onClick: () => onCopy(row.id),
                  color: 'primary',
                },
              ],
            },
            {
              title: 'Gefahrenzone',
              dropdownItems: [
                {
                  title: t('dialogs.buttons.delete'),
                  description: 'Diesen Schüler dauerhaft löschen.',
                  startContent: <IoTrashOutline size={25} />,
                  onClick: () => onDeleteItem(row.id, row.student_id ?? ''),
                  className: 'text-danger',
                  color: 'danger',
                },
              ],
            },
          ]}
        />
      </div>
    ),
  },
];
