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
import PencilIcon from '@/components/icons/pencil';
import { PiCopySimpleLight, PiArrowCounterClockwise } from 'react-icons/pi';
import { Language } from '@/lib/i18n-constants';
import { TableTranslationFn } from '@/hooks/use-translation';

type Columns = {
  sortConfig?: any;
  onDeleteItem: (transaction_id: string, student_id: string) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onCopy: (id: string) => void;
  onEdit: (data: TCreditTransaction) => void;
  onInvoicePdfView: (data: TCreditTransaction) => void;
  onRefund: (data: TCreditTransaction) => void;
  translate: TableTranslationFn;
  locale: Language;
};

// Helper to check if transaction has any refunds
function hasRefunds(transaction: TCreditTransaction): boolean {
  return (transaction.refund_transactions?.length ?? 0) > 0;
}

// Helper to check if transaction is fully refunded
function isFullyRefunded(transaction: TCreditTransaction): boolean {
  if (!hasRefunds(transaction)) return false;
  const originalAmount = Math.abs(Number(transaction.amount));
  // Use absolute value since refund amounts are stored as negative
  const refundedAmount = transaction.refund_transactions!.reduce(
    (sum, refund) => sum + Math.abs(Number(refund.amount)),
    0
  );
  return refundedAmount >= originalAmount;
}

function getPaymentType(
  type: CreditTransactionType,
  translate: TableTranslationFn
): string {
  switch (type) {
    case CreditTransactionType.TOP_UP:
      return translate('table.payment.topUp');

    case CreditTransactionType.ADJUSTMENT:
      return translate('table.payment.adjustment');

    case CreditTransactionType.DEDUCTION:
      return translate('table.payment.deduction');

    case CreditTransactionType.REFUND:
      return translate('table.payment.refundType');

    default:
      return '';
  }
}

const formatNumber = (num: number): string =>
  Number.isInteger(num) ? `${num},00` : num.toString().replace('.', ',');

export const getColumns = ({
  sortConfig,
  onHeaderCellClick,
  translate,
  locale,
  ...props
}: Columns) => [
  {
    title: <HeaderCell title={translate('table.payment.subject')} />,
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
        title={translate('table.payment.date')}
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
        title={translate('table.payment.amount')}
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
    render: (value: string, row: TCreditTransaction) => {
      const amount = value ? (JSON.parse(value) as number) : 0;
      const hasRefunds =
        row.refund_transactions && row.refund_transactions.length > 0;
      const refundedAmount = hasRefunds
        ? row.refund_transactions!.reduce((sum, r) => sum + Number(r.amount), 0)
        : 0;
      const fullyRefunded = isFullyRefunded(row);

      return (
        <div className="flex flex-col">
          <Text className="font-medium text-gray-700">
            € {formatNumber(amount)}
          </Text>
          {hasRefunds && (
            <Text
              className={`text-xs ${
                fullyRefunded ? 'text-red-500' : 'text-orange-500'
              }`}
            >
              {fullyRefunded
                ? translate('table.payment.fullyRefunded')
                : `${translate(
                    'table.payment.partiallyRefunded'
                  )} (€${formatNumber(refundedAmount)})`}
            </Text>
          )}
        </div>
      );
    },
  },
  {
    title: (
      <HeaderCell
        sortable
        title={translate('table.payment.paymentType')}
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
        {getPaymentType(row.type, translate)}
      </Text>
    ),
  },
  {
    title: <HeaderCell title={translate('table.payment.actions')} />,
    dataIndex: 'action',
    key: 'action',
    width: 50,
    render: (_: string, row: TCreditTransaction) => (
      <div className="flex items-center justify-end gap-3 pe-3">
        <DropdownMenuComponent
          button={
            <Tooltip
              size="sm"
              content={() => translate('table.payment.actions')}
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
              title: translate('table.payment.actions'),
              dropdownItems: [
                // Edit action - not available for REFUND transactions or transactions with refunds
                ...(row.type !== CreditTransactionType.REFUND &&
                !hasRefunds(row)
                  ? [
                      {
                        title: translate('table.payment.edit'),
                        description: translate('table.payment.editDescription'),
                        startContent: <PencilIcon className="h-4 w-4" />,
                        color: 'primary' as const,
                        onClick: () => props.onEdit(row),
                      },
                    ]
                  : []),
                {
                  title: translate('table.payment.receipt'),
                  description: translate('table.payment.receiptDescription'),
                  startContent: <FaRegFilePdf size={25} />,
                  color: 'primary',
                  onClick: () => props.onInvoicePdfView(row),
                },
                // Copy Receipt ID - only show if invoice exists
                ...(row.invoice?.invoice_number_formatted
                  ? [
                      {
                        title: translate('table.payment.copyReceiptId'),
                        description: translate(
                          'table.payment.copyReceiptIdDescription'
                        ),
                        startContent: <PiCopySimpleLight size={25} />,
                        onClick: () =>
                          props.onCopy(row.invoice!.invoice_number_formatted ?? ''),
                        color: 'primary' as const,
                      },
                    ]
                  : []),
                // Refund action - for TOP_UP and DEDUCTION transactions that aren't fully refunded
                ...((row.type === CreditTransactionType.DEDUCTION ||
                  row.type === CreditTransactionType.TOP_UP) &&
                !isFullyRefunded(row)
                  ? [
                      {
                        title: translate('table.payment.refund'),
                        description: translate(
                          'table.payment.refundDescription'
                        ),
                        startContent: <PiArrowCounterClockwise size={20} />,
                        onClick: () => props.onRefund(row),
                        color: 'warning' as const,
                      },
                    ]
                  : []),
              ],
            },
            {
              title: translate('table.payment.dangerZone'),
              dropdownItems: [
                {
                  title: translate('table.payment.delete'),
                  description: translate('table.payment.deleteDescription'),
                  startContent: <IoTrashOutline size={25} />,
                  onClick: () =>
                    props.onDeleteItem(row.id, row.student_id ?? ''),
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
