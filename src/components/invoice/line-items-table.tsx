'use client';

import React, { useMemo } from 'react';
import { PiPlus, PiPencilSimple, PiTrash, PiReceipt } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import {
  useInvoiceLineItems,
  useDeleteLineItem,
} from '@/hooks/api/use-invoice-line-items';
import {
  TInvoiceLineItem,
  CoverageCategory,
} from '@/data/api/helper/fahrschule/credit-transaction-data';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@heroui/react';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';

interface Props {
  invoiceId: string | undefined;
  studentId?: string;
  className?: string;
  onAddItem?: () => void;
  onEditItem?: (item: TInvoiceLineItem) => void;
  readOnly?: boolean;
}

/**
 * InvoiceLineItemsTable displays the line items for an invoice.
 * Supports viewing, adding, editing, and deleting line items.
 */
const InvoiceLineItemsTable = ({
  invoiceId,
  studentId,
  className,
  onAddItem,
  onEditItem,
  readOnly = false,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');

  const { data: lineItems, isLoading } = useInvoiceLineItems(invoiceId);
  const deleteLineItem = useDeleteLineItem();

  const handleDelete = (lineItemId: string) => {
    if (confirm(t('lineItems.deleteItem') + '?')) {
      deleteLineItem.mutate({ lineItemId, invoiceId, studentId });
    }
  };

  const getCategoryLabel = (category: CoverageCategory) => {
    return t(`lineItems.categories.${category}`);
  };

  // Calculate totals
  const totals = useMemo(() => {
    if (!lineItems || lineItems.length === 0) {
      return { subtotal: 0, tax: 0, total: 0 };
    }
    return lineItems.reduce(
      (acc, item) => ({
        subtotal: acc.subtotal + (item.line_total - item.line_tax),
        tax: acc.tax + item.line_tax,
        total: acc.total + item.line_total,
      }),
      { subtotal: 0, tax: 0, total: 0 }
    );
  }, [lineItems]);

  return (
    <div className={`w-full ${className || ''}`}>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PiReceipt className="h-5 w-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('lineItems.title')}
          </h3>
        </div>
        {!readOnly && onAddItem && (
          <Button
            variant="outline"
            size="sm"
            onClick={onAddItem}
            className="flex items-center gap-1"
          >
            <PiPlus className="h-4 w-4" />
            {t('lineItems.addItem')}
          </Button>
        )}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-primary" />
        </div>
      ) : lineItems && lineItems.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-600">
                  {t('lineItems.category')}
                </th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">
                  {t('lineItems.itemDescription')}
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">
                  {t('lineItems.quantity')}
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">
                  {t('lineItems.unitPrice')}
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">
                  {t('lineItems.taxRate')}
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">
                  {t('lineItems.discount')}
                </th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">
                  {t('lineItems.lineTotal')}
                </th>
                {!readOnly && (
                  <th className="px-4 py-3 text-center font-medium text-gray-600">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-gray-100 hover:bg-gray-50"
                >
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {getCategoryLabel(item.category)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-800">
                    {item.description}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-800">
                    {item.quantity}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-800">
                    {convertToDecimalPlaces(item.unit_price)} €
                  </td>
                  <td className="px-4 py-3 text-right text-gray-800">
                    {(item.tax_rate * 100).toFixed(0)}%
                  </td>
                  <td className="px-4 py-3 text-right text-gray-800">
                    {item.discount_amount && item.discount_amount > 0
                      ? `${convertToDecimalPlaces(item.discount_amount)} €`
                      : '-'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {convertToDecimalPlaces(item.line_total)} €
                  </td>
                  {!readOnly && (
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        {onEditItem && (
                          <Tooltip content={t('lineItems.editItem')}>
                            <Button
                              variant="text"
                              size="sm"
                              onClick={() => onEditItem(item)}
                              className="h-8 w-8 p-0"
                            >
                              <PiPencilSimple className="h-4 w-4" />
                            </Button>
                          </Tooltip>
                        )}
                        <Tooltip content={t('lineItems.deleteItem')}>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={() => handleDelete(item.id)}
                            disabled={deleteLineItem.isPending}
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                          >
                            <PiTrash className="h-4 w-4" />
                          </Button>
                        </Tooltip>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            {/* Totals */}
            <tfoot>
              <tr className="border-t border-gray-200 bg-gray-50">
                <td
                  colSpan={readOnly ? 5 : 6}
                  className="px-4 py-3 text-right font-medium text-gray-600"
                >
                  Subtotal:
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-800">
                  {convertToDecimalPlaces(totals.subtotal)} €
                </td>
                {!readOnly && <td />}
              </tr>
              <tr className="bg-gray-50">
                <td
                  colSpan={readOnly ? 5 : 6}
                  className="px-4 py-3 text-right font-medium text-gray-600"
                >
                  {t('lineItems.lineTax')}:
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-800">
                  {convertToDecimalPlaces(totals.tax)} €
                </td>
                {!readOnly && <td />}
              </tr>
              <tr className="border-t-2 border-gray-300 bg-gray-100">
                <td
                  colSpan={readOnly ? 5 : 6}
                  className="px-4 py-3 text-right text-base font-bold text-gray-800"
                >
                  Total:
                </td>
                <td className="px-4 py-3 text-right text-base font-bold text-gray-900">
                  {convertToDecimalPlaces(totals.total)} €
                </td>
                {!readOnly && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12 text-center">
          <PiReceipt className="mb-2 h-10 w-10 text-gray-400" />
          <p className="text-sm font-medium text-gray-600">
            {t('lineItems.noItems')}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {t('lineItems.noItemsDescription')}
          </p>
          {!readOnly && onAddItem && (
            <Button
              variant="outline"
              size="sm"
              onClick={onAddItem}
              className="mt-4 flex items-center gap-1"
            >
              <PiPlus className="h-4 w-4" />
              {t('lineItems.addItem')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default InvoiceLineItemsTable;
