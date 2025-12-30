'use client';

import React from 'react';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@heroui/react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { PiDownload, PiX } from 'react-icons/pi';
import {
  TrainingInvoiceWithRelations,
  InvoiceStatus,
} from '@/data/api/helper/fahrschule/invoice-data';
import { useDownloadInvoicePdf } from '@/hooks/api/use-invoice-lifecycle';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import Image from 'next/image';

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: TrainingInvoiceWithRelations;
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

const InvoiceHeader = (_props: { invoice: TrainingInvoiceWithRelations }) => (
  <div className="flex items-start justify-between border-b border-gray-200 pb-6">
    {/* Logo */}
    <div className="flex-shrink-0">
      <Image
        src="/logo-primary.svg"
        alt="Company Logo"
        width={180}
        height={60}
        className="h-auto w-[180px]"
      />
    </div>

    {/* RECHNUNG Title */}
    <div className="text-right">
      <h1 className="text-3xl font-bold text-gray-900">RECHNUNG</h1>
    </div>
  </div>
);

const InvoiceMetaSection = ({
  invoice,
  t,
}: {
  invoice: TrainingInvoiceWithRelations;
  t: (key: string) => string;
}) => (
  <div className="mt-6 grid grid-cols-2 gap-8">
    {/* Company Address */}
    <div className="text-sm text-gray-600">
      <p className="font-medium text-gray-900">BA Bildungsakademie GmbH</p>
      <p>Mittelhäuser Str. 70</p>
      <p>99089 Erfurt</p>
    </div>

    {/* Invoice Details */}
    <div className="text-right">
      <h3 className="mb-2 font-semibold text-gray-900">
        {t('view.invoiceDetails')}
      </h3>
      <table className="ml-auto text-sm">
        <tbody>
          <tr>
            <td className="pr-4 text-gray-600">{t('fields.invoiceNumber')}:</td>
            <td className="font-medium text-gray-900">
              {invoice.invoice_number_formatted ||
                `BA-${invoice.invoice_number}`}
            </td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">{t('fields.issueDate')}:</td>
            <td className="font-medium text-gray-900">
              {format(new Date(invoice.issue_date), 'dd.MM.yyyy', {
                locale: de,
              })}
            </td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">{t('fields.dueDate')}:</td>
            <td className="font-medium text-gray-900">
              {format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);

const CustomerAddressBlock = ({
  invoice,
}: {
  invoice: TrainingInvoiceWithRelations;
}) => {
  const customer = invoice.student || invoice.benefactor;

  if (!customer) {
    return null;
  }

  return (
    <div className="mt-8 text-sm">
      <p className="text-gray-500">Herrn/Frau</p>
      <p className="font-medium text-gray-900">
        {customer.first_name} {customer.last_name}
      </p>
      {customer.email && <p className="text-gray-600">{customer.email}</p>}
    </div>
  );
};

const InvoiceLineItemsTable = ({
  invoice,
  t,
}: {
  invoice: TrainingInvoiceWithRelations;
  t: (key: string) => string;
}) => (
  <div className="mt-8">
    <table className="w-full border-collapse">
      <thead>
        <tr className="border-b-2 border-gray-300 bg-gray-50">
          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
            {t('view.lineItems.description')}
          </th>
          <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
            {t('view.lineItems.quantity')}
          </th>
          <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
            {t('view.lineItems.unitPrice')}
          </th>
          <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
            {t('view.lineItems.total')}
          </th>
        </tr>
      </thead>
      <tbody>
        {invoice.invoice_line_items?.map((item, index) => (
          <tr key={item.id || index} className="border-b border-gray-200">
            <td className="px-4 py-3 text-sm text-gray-700">
              {item.description}
            </td>
            <td className="px-4 py-3 text-center text-sm text-gray-700">
              {item.quantity}
            </td>
            <td className="px-4 py-3 text-right text-sm text-gray-700">
              €{convertToDecimalPlaces(item.unit_price)}
            </td>
            <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
              €{convertToDecimalPlaces(item.total)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const InvoiceTotals = ({
  invoice,
  t,
}: {
  invoice: TrainingInvoiceWithRelations;
  t: (key: string) => string;
}) => (
  <div className="mt-6 flex justify-end">
    <table className="text-sm">
      <tbody>
        <tr>
          <td className="px-4 py-2 text-gray-600">{t('view.subtotal')}</td>
          <td className="px-4 py-2 text-right font-medium text-gray-900">
            €{convertToDecimalPlaces(invoice.subtotal)}
          </td>
        </tr>
        <tr>
          <td className="px-4 py-2 text-gray-600">{t('view.vat')} (19%)</td>
          <td className="px-4 py-2 text-right font-medium text-gray-900">
            €{convertToDecimalPlaces(invoice.tax_amount)}
          </td>
        </tr>
        <tr className="border-t-2 border-gray-300">
          <td className="px-4 py-3 font-semibold text-gray-900">
            {t('view.grandTotal')}
          </td>
          <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
            €{convertToDecimalPlaces(invoice.total_amount)}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
);

const BankDetailsSection = ({ t }: { t: (key: string) => string }) => (
  <div className="mt-8 grid grid-cols-2 gap-8 border-t border-gray-200 pt-6">
    {/* Bank Details */}
    <div>
      <h3 className="mb-2 font-semibold text-gray-900">
        {t('view.bankDetails')}
      </h3>
      <table className="text-sm">
        <tbody>
          <tr>
            <td className="pr-4 text-gray-600">Bank:</td>
            <td className="text-gray-900">Deutschen Bank</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">BIC:</td>
            <td className="text-gray-900">HELADEF1ILK</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">IBAN:</td>
            <td className="text-gray-900">DE22 2938 2938 2017 5931 92</td>
          </tr>
        </tbody>
      </table>
    </div>

    {/* Office Hours */}
    <div>
      <h3 className="mb-2 font-semibold text-gray-900">
        {t('view.officeHours')}
      </h3>
      <table className="text-sm">
        <tbody>
          <tr>
            <td className="pr-4 text-gray-600">Mo:</td>
            <td className="text-gray-900">08:00 bis 17:00 Uhr</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">Di:</td>
            <td className="text-gray-900">08:00 bis 18:00 Uhr</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">Mi:</td>
            <td className="text-gray-900">08:00 bis 17:00 Uhr</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">Do:</td>
            <td className="text-gray-900">08:00 bis 18:00 Uhr</td>
          </tr>
          <tr>
            <td className="pr-4 text-gray-600">Fr:</td>
            <td className="text-gray-900">08:00 bis 16:00 Uhr</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);

const PaymentMethodSection = ({ t }: { t: (key: string) => string }) => (
  <div className="mt-6">
    <h3 className="mb-2 font-semibold text-gray-900">
      {t('view.paymentMethod')}
    </h3>
    <p className="text-sm text-gray-600">{t('view.paymentMethodText')}</p>
    <div className="mt-2 text-sm">
      <p className="text-gray-900">
        <strong>Bank:</strong> Deutschen Bank
      </p>
      <p className="text-gray-900">
        <strong>BIC:</strong> HELADEF1ILK
      </p>
      <p className="text-gray-900">
        <strong>IBAN:</strong> DE22 2938 2938 2017 5931 92
      </p>
    </div>
  </div>
);

const InvoiceFooter = ({ t }: { t: (key: string) => string }) => (
  <div className="mt-8 border-t border-gray-200 pt-6">
    <h3 className="mb-2 font-semibold text-gray-900">{t('view.termsTitle')}</h3>
    <p className="text-xs text-gray-500">{t('view.termsText')}</p>
    <p className="mt-2 text-xs text-gray-400">{t('view.legalNotice')}</p>

    <div className="mt-6 border-t border-gray-100 pt-4 text-center">
      <p className="text-sm font-medium text-gray-700">{t('view.thankYou')}</p>
      <p className="mt-1 text-xs text-gray-500">{t('view.paymentTerms')}</p>
    </div>
  </div>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const InvoiceViewModal = ({
  isOpen,
  onClose,
  invoice,
}: InvoiceViewModalProps): JSX.Element => {
  const t = useTranslations('invoice');
  const downloadPdf = useDownloadInvoicePdf();

  const handleDownloadPdf = () => {
    downloadPdf.mutate({
      invoiceId: invoice.id,
      filename: `Rechnung-${
        invoice.invoice_number_formatted || invoice.invoice_number
      }.pdf`,
    });
  };

  const canDownloadPdf = invoice.status !== InvoiceStatus.DRAFT;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="4xl"
      scrollBehavior="inside"
      classNames={{
        base: 'bg-gray-0',
        header: 'border-b border-gray-200',
        body: 'p-0',
        footer: 'border-t border-gray-200',
      }}
    >
      <ModalContent>
        {(onCloseModal) => (
          <>
            <ModalHeader className="flex items-center justify-between">
              <span className="text-lg font-semibold">{t('view.title')}</span>
            </ModalHeader>

            <ModalBody className="p-8">
              {/* PDF-like Invoice Document */}
              <div className="invoice-document mx-auto max-w-[800px] rounded-lg border border-gray-200 bg-gray-0 p-8 shadow-sm">
                <InvoiceHeader invoice={invoice} />
                <InvoiceMetaSection invoice={invoice} t={t} />
                <CustomerAddressBlock invoice={invoice} />
                <InvoiceLineItemsTable invoice={invoice} t={t} />
                <InvoiceTotals invoice={invoice} t={t} />
                <BankDetailsSection t={t} />
                <PaymentMethodSection t={t} />
                <InvoiceFooter t={t} />
              </div>
            </ModalBody>

            <ModalFooter className="flex items-center justify-between">
              <Button variant="outline" onClick={onCloseModal}>
                <PiX className="mr-2 h-4 w-4" />
                {t('view.close')}
              </Button>

              {canDownloadPdf && (
                <Button
                  onClick={handleDownloadPdf}
                  disabled={downloadPdf.isLoading}
                >
                  <PiDownload className="mr-2 h-4 w-4" />
                  {downloadPdf.isLoading
                    ? t('actions.downloading')
                    : t('actions.downloadPdf')}
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default InvoiceViewModal;
