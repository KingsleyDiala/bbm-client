'use client';

import { HeaderCell } from '@/components/ui/table';
import { Text } from '@/components/ui/text';
import DateCell from '@/components/ui/date-cell';
import { parseISO } from 'date-fns';
import { Badge } from 'rizzui';
import type {
  FinancialLedgerEntry,
  LedgerEntryType,
} from '@/types/reconciliation';
import type { CommonKeys } from '@/types/i18n';

interface Columns {
  data: FinancialLedgerEntry[];
  sortConfig?: any;
  onHeaderCellClick: (value: string) => void;
  t: (key: CommonKeys, options?: any) => string;
}

/**
 * Get display label for ledger entry type
 */
function getEntryTypeLabel(type: LedgerEntryType): string {
  const labels: Record<LedgerEntryType, string> = {
    INVOICE_ISSUED: 'Rechnung erstellt',
    PAYMENT_RECEIVED: 'Zahlung erhalten',
    CREDIT_NOTE_APPLIED: 'Gutschrift angewendet',
    CREDIT_TOP_UP: 'Guthaben aufgeladen',
    CREDIT_DEDUCTION: 'Guthaben abgezogen',
    ADJUSTMENT_CREDIT: 'Anpassung (Gutschrift)',
    ADJUSTMENT_DEBIT: 'Anpassung (Belastung)',
    REFUND_ISSUED: 'Rückerstattung',
    VOID_REVERSAL: 'Stornierung',
  };
  return labels[type] || type;
}

/**
 * Get badge color for ledger entry type
 */
function getEntryTypeBadgeColor(
  type: LedgerEntryType
): 'primary' | 'success' | 'danger' | 'warning' | 'secondary' {
  switch (type) {
    case 'PAYMENT_RECEIVED':
    case 'CREDIT_TOP_UP':
    case 'CREDIT_NOTE_APPLIED':
    case 'ADJUSTMENT_CREDIT':
      return 'success';
    case 'INVOICE_ISSUED':
    case 'CREDIT_DEDUCTION':
    case 'ADJUSTMENT_DEBIT':
      return 'danger';
    case 'REFUND_ISSUED':
      return 'warning';
    case 'VOID_REVERSAL':
      return 'secondary';
    default:
      return 'primary';
  }
}

const formatNumber = (num: number): string =>
  Number.isInteger(num) ? `${num},00` : num.toFixed(2).replace('.', ',');

export const getLedgerColumns = ({
  sortConfig,
  onHeaderCellClick,
  t: _t,
}: Columns) => [
  {
    title: <HeaderCell title="Beschreibung" />,
    dataIndex: 'description',
    key: 'description',
    width: 200,
    render: (value: string) => (
      <Text className="line-clamp-2 font-medium text-gray-700">{value}</Text>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Datum"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'created_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 120,
    render: (value: string) => {
      return value ? <DateCell hideTime date={parseISO(value)} /> : null;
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
    width: 100,
    render: (value: string, row: FinancialLedgerEntry) => {
      const amount = parseFloat(value);
      // Determine if this is a credit (decreases balance) or debit (increases balance)
      const isCredit = [
        'PAYMENT_RECEIVED',
        'CREDIT_NOTE_APPLIED',
        'CREDIT_TOP_UP',
        'ADJUSTMENT_CREDIT',
      ].includes(row.entry_type);

      return (
        <Text
          className={`font-medium ${
            isCredit ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {isCredit ? '-' : '+'} € {formatNumber(amount)}
        </Text>
      );
    },
  },
  {
    title: <HeaderCell title="Typ" />,
    dataIndex: 'entry_type',
    key: 'entry_type',
    width: 150,
    render: (value: LedgerEntryType) => (
      <Badge
        variant="flat"
        color={getEntryTypeBadgeColor(value)}
        className="text-xs"
      >
        {getEntryTypeLabel(value)}
      </Badge>
    ),
  },
  {
    title: <HeaderCell title="Saldo danach" />,
    dataIndex: 'balance_after',
    key: 'balance_after',
    width: 120,
    render: (value: string) => {
      const balance = parseFloat(value);
      return (
        <Text
          className={`font-medium ${
            balance < 0
              ? 'text-green-600'
              : balance > 0
              ? 'text-red-600'
              : 'text-gray-700'
          }`}
        >
          € {formatNumber(balance)}
        </Text>
      );
    },
  },
];
