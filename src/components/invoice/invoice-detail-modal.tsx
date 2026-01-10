'use client';

import React, { useState } from 'react';
import { PiX, PiReceipt, PiFilePdf } from 'react-icons/pi';
import { useTranslations } from 'next-intl';
import { TCreditTransaction } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { TStudent } from 'store/fs-manager/types';
import { Button } from '@/components/ui/button';
import { Tabs, Tab } from '@heroui/react';
import { InvoiceLineItemsTable, LineItemModal } from '@/components/invoice';
import { TInvoiceLineItem } from '@/data/api/helper/fahrschule/credit-transaction-data';
import { useFileUrl } from '@/hooks/api/use-file-url';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import ApiError from '@/components/ui/api-error';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { format } from 'date-fns';

interface Props {
  transaction: TCreditTransaction;
  student?: TStudent;
  onClose: () => void;
}

/**
 * InvoiceDetailModal shows detailed invoice information including:
 * - Invoice summary (amount, date, type)
 * - Line items table
 * - PDF preview tab
 */
const InvoiceDetailModal = ({
  transaction,
  student,
  onClose,
}: Props): JSX.Element => {
  const t = useTranslations('creditTransactions');
  const [selectedTab, setSelectedTab] = useState('details');
  const [showLineItemModal, setShowLineItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<TInvoiceLineItem | undefined>(
    undefined
  );

  // Get invoice file ID for PDF preview
  const invoiceFileId = transaction.invoice?.file_id ?? null;
  const {
    data: fileData,
    isLoading: isLoadingPdf,
    isError: isPdfError,
    error: pdfError,
    refetch: refetchPdf,
  } = useFileUrl(invoiceFileId);

  const handleAddItem = () => {
    setEditingItem(undefined);
    setShowLineItemModal(true);
  };

  const handleEditItem = (item: TInvoiceLineItem) => {
    setEditingItem(item);
    setShowLineItemModal(true);
  };

  const handleCloseLineItemModal = () => {
    setShowLineItemModal(false);
    setEditingItem(undefined);
  };

  // Format transaction date
  const formattedDate = transaction.date
    ? format(new Date(transaction.date), 'dd.MM.yyyy')
    : '-';

  return (
    <div className="flex max-h-[90vh] w-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiReceipt className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('lineItems.invoiceDetails')}
            </h2>
            <p className="text-sm text-gray-500">
              {transaction.description || t('lineItems.noDescription')}
            </p>
          </div>
        </div>
        <Button variant="text" onClick={onClose} className="p-2">
          <PiX className="h-5 w-5" />
        </Button>
      </div>

      {/* Invoice Summary */}
      <div className="grid grid-cols-3 gap-4 border-b border-gray-200 bg-gray-50 p-4">
        <div>
          <span className="text-xs font-medium uppercase text-gray-500">
            {t('lineItems.amount')}
          </span>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {convertToDecimalPlaces(Number(transaction.amount))} €
          </p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase text-gray-500">
            {t('lineItems.date')}
          </span>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {formattedDate}
          </p>
        </div>
        <div>
          <span className="text-xs font-medium uppercase text-gray-500">
            {t('lineItems.transactionId')}
          </span>
          <p className="mt-1 font-mono text-sm text-gray-700">
            {transaction.id.slice(0, 8)}...
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-auto p-4">
        <Tabs
          aria-label="Invoice tabs"
          selectedKey={selectedTab}
          onSelectionChange={(key) => setSelectedTab(key as string)}
          classNames={{
            tabList: 'mb-4',
          }}
        >
          <Tab
            key="details"
            title={
              <div className="flex items-center gap-2">
                <PiReceipt className="h-4 w-4" />
                {t('lineItems.lineItems')}
              </div>
            }
          >
            <InvoiceLineItemsTable
              invoiceId={transaction.id}
              studentId={student?.id}
              onAddItem={handleAddItem}
              onEditItem={handleEditItem}
              readOnly={false}
            />
          </Tab>
          {invoiceFileId && (
            <Tab
              key="pdf"
              title={
                <div className="flex items-center gap-2">
                  <PiFilePdf className="h-4 w-4" />
                  {t('lineItems.pdfPreview')}
                </div>
              }
            >
              {isLoadingPdf ? (
                <div className="flex min-h-[400px] items-center justify-center">
                  <LoadingSpinner width={60} height={60} label="Lade PDF..." />
                </div>
              ) : isPdfError || !fileData?.url ? (
                <ApiError
                  error={pdfError as any}
                  className="min-h-[400px]"
                  retry={refetchPdf}
                />
              ) : (
                <iframe
                  src={fileData.url}
                  title="Invoice PDF"
                  className="h-[600px] w-full rounded-lg border"
                  style={{ border: 'none' }}
                />
              )}
            </Tab>
          )}
        </Tabs>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('lineItems.close')}
        </Button>
      </div>

      {/* Line Item Modal */}
      {showLineItemModal && (
        <LineItemModal
          isOpen={showLineItemModal}
          onClose={handleCloseLineItemModal}
          invoiceId={transaction.id}
          studentId={student?.id}
          editItem={editingItem}
        />
      )}
    </div>
  );
};

export default InvoiceDetailModal;
