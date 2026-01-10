'use client';

import React, { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { PiDownload, PiPrinter, PiX } from 'react-icons/pi';
import {
  TrainingInvoiceWithRelations,
  InvoiceStatus,
  InvoiceType,
} from '@/data/api/helper/fahrschule/invoice-data';
import { TCompanySettings } from '@/data/api/helper/fahrschule/company-settings';
import { useDownloadInvoicePdf, useInvoice } from '@/hooks/api/use-invoice-lifecycle';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import {
  useCompanySettings,
  formatOpeningHours,
} from '@/hooks/api/use-company-settings';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import Image from 'next/image';
import { QRCodeSVG } from 'qrcode.react';

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceViewContentProps {
  invoice: TrainingInvoiceWithRelations;
  onClose: () => void;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate EPC QR Code data string for SEPA bank transfers.
 * EPC (European Payments Council) QR Code format allows banking apps
 * to auto-fill payment details when scanned.
 *
 * @see https://www.europeanpaymentscouncil.eu/document-library/guidance-documents/quick-response-code-guidelines-enable-data-capture-initiation
 */
const generateEpcQrData = (
  iban: string,
  bic: string,
  beneficiary: string,
  amount: number | string,
  reference: string
): string | null => {
  // Convert amount to number (handles string/Decimal from database)
  const numericAmount =
    typeof amount === 'number' ? amount : parseFloat(String(amount));

  // Validate required fields
  if (!iban || !beneficiary || isNaN(numericAmount) || numericAmount <= 0) {
    return null;
  }

  // Clean and format IBAN (remove spaces)
  const cleanIban = iban.replace(/\s/g, '');

  // EPC QR Code format (version 002)
  const lines = [
    'BCD', // Service Tag (fixed)
    '002', // Version
    '1', // Character set (1 = UTF-8)
    'SCT', // Identification (SEPA Credit Transfer)
    bic || '', // BIC (optional in SEPA)
    beneficiary.substring(0, 70), // Beneficiary name (max 70 chars)
    cleanIban, // IBAN
    `EUR${numericAmount.toFixed(2)}`, // Amount in EUR format
    '', // Purpose code (optional)
    reference.substring(0, 140), // Reference (max 140 chars)
    '', // Display text (optional)
  ];

  return lines.join('\n');
};

// ============================================================================
// HELPER COMPONENTS (German only - no translations)
// ============================================================================

/**
 * Get status badge styling and label for invoice status
 * @param status The invoice status
 * @param invoiceType Optional invoice type for context-specific labels
 */
const getStatusBadge = (
  status: InvoiceStatus,
  invoiceType?: string
): { label: string; bgColor: string; textColor: string } => {
  // Credit notes (Gutschrift) use VOID status but should display "ERSTATTET"
  if (invoiceType === InvoiceType.CREDIT_NOTE && (status === InvoiceStatus.VOIDED || (status as string) === 'VOID')) {
    return {
      label: 'ERSTATTET',
      bgColor: '#fef3c7', // amber-100
      textColor: '#92400e', // amber-800
    };
  }

  // Receipts (Quittung) show "ERHALTEN" (received) instead of "BEZAHLT"
  if (invoiceType === InvoiceType.RECEIPT && status === InvoiceStatus.PAID) {
    return {
      label: 'ERHALTEN',
      bgColor: '#dcfce7', // green-100
      textColor: '#166534', // green-800
    };
  }

  switch (status) {
    case InvoiceStatus.PAID:
      return {
        label: 'BEZAHLT',
        bgColor: '#dcfce7', // green-100
        textColor: '#166534', // green-800
      };
    case InvoiceStatus.PARTIAL:
      return {
        label: 'TEILWEISE BEZAHLT',
        bgColor: '#fef9c3', // yellow-100
        textColor: '#854d0e', // yellow-800
      };
    case InvoiceStatus.OVERDUE:
      return {
        label: 'ÜBERFÄLLIG',
        bgColor: '#fee2e2', // red-100
        textColor: '#991b1b', // red-800
      };
    case InvoiceStatus.VOIDED:
      return {
        label: 'STORNIERT',
        bgColor: '#f3f4f6', // gray-100
        textColor: '#374151', // gray-700
      };
    case InvoiceStatus.REFUNDED:
      return {
        label: 'ERSTATTET',
        bgColor: '#f3e8ff', // purple-100
        textColor: '#6b21a8', // purple-800
      };
    case InvoiceStatus.SENT:
      return {
        label: 'OFFEN',
        bgColor: '#dbeafe', // blue-100
        textColor: '#1e40af', // blue-800
      };
    case InvoiceStatus.DRAFT:
      return {
        label: 'ENTWURF',
        bgColor: '#f3f4f6', // gray-100
        textColor: '#6b7280', // gray-500
      };
    default:
      return {
        label: status,
        bgColor: '#f3f4f6',
        textColor: '#374151',
      };
  }
};

/**
 * Get document title based on invoice type
 */
const getDocumentTitle = (invoiceType: string): string => {
  switch (invoiceType) {
    case InvoiceType.CREDIT_NOTE:
      return 'GUTSCHRIFT';
    case InvoiceType.RECEIPT:
      return 'QUITTUNG';
    default:
      return 'RECHNUNG';
  }
};

const InvoiceHeader = ({
  invoice,
  companySettings,
}: {
  invoice: TrainingInvoiceWithRelations;
  companySettings?: TCompanySettings;
}) => {
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const statusBadge = getStatusBadge(invoice.status, invoice.invoice_type);
  const documentTitle = getDocumentTitle(invoice.invoice_type);

  return (
    <div className="flex items-start justify-between border-b border-gray-200 pb-6">
      {/* Logo */}
      <div className="flex-shrink-0">
        {companySettings?.logo_file?.url ? (
          // Use regular img tag for external S3 URLs to avoid Next.js Image optimization issues
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={companySettings.logo_file.url}
            alt={companySettings.company_name || 'Firmenlogo'}
            width={180}
            height={60}
            className="h-[60px] w-auto max-w-[180px] object-contain"
          />
        ) : (
          <Image
            src="/logo-primary.svg"
            alt="Firmenlogo"
            width={180}
            height={60}
            className="h-auto w-[180px]"
          />
        )}
      </div>

      {/* Invoice Title and Status */}
      <div className="text-right">
        <h1
          className="text-3xl font-bold"
          style={{ color: isReceipt ? '#16a34a' : isCreditNote ? '#f59e0b' : '#111827' }}
        >
          {documentTitle}
        </h1>
        {/* Status Badge */}
        <span
          className="mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold"
          style={{
            backgroundColor: statusBadge.bgColor,
            color: statusBadge.textColor,
          }}
        >
          {statusBadge.label}
        </span>
        {/* Credit Note - Refund confirmation */}
        {isCreditNote && (
          <p className="mt-2 text-sm font-medium text-amber-600">
            Erstattung dem Kundenkonto gutgeschrieben
          </p>
        )}
        {/* Receipt Payment Confirmation */}
        {isReceipt && (
          <p className="mt-2 text-sm font-medium text-green-600">
            Zahlungseingang bestätigt
          </p>
        )}
      </div>
    </div>
  );
};

const InvoiceMetaSection = ({
  invoice,
  companySettings,
}: {
  invoice: TrainingInvoiceWithRelations;
  companySettings?: TCompanySettings;
}) => {
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;

  // Get appropriate labels based on document type
  const getDetailsTitle = () => {
    if (isReceipt) return 'Quittungsdetails';
    if (isCreditNote) return 'Gutschriftdetails';
    return 'Rechnungsdetails';
  };

  const getNumberLabel = () => {
    if (isReceipt) return 'Quittungsnummer:';
    if (isCreditNote) return 'Gutschriftnummer:';
    return 'Rechnungsnummer:';
  };

  return (
    <div className="mt-6 grid grid-cols-2 gap-8">
      {/* Company Address */}
      <div className="text-sm text-gray-600">
        <p className="font-medium text-gray-900">
          {companySettings?.company_name || 'Firmenname'}
        </p>
        {companySettings?.address && <p>{companySettings.address}</p>}
        {(companySettings?.postcode || companySettings?.city) && (
          <p>
            {[companySettings.postcode, companySettings.city]
              .filter(Boolean)
              .join(' ')}
          </p>
        )}
        {companySettings?.country && <p>{companySettings.country}</p>}
        {/* Tax Information - legally required (§14 UStG) */}
        {(companySettings?.vat_number || companySettings?.tax_id) && (
          <div className="mt-2 text-xs text-gray-500">
            {companySettings.vat_number &&
              (companySettings.invoice_show_vat_number ?? true) && (
                <p>USt-IdNr.: {companySettings.vat_number}</p>
              )}
            {companySettings.tax_id &&
              (companySettings.invoice_show_tax_id ?? true) && (
                <p>Steuernummer: {companySettings.tax_id}</p>
              )}
          </div>
        )}
        {/* Optional company info (controlled by toggles) */}
        {(companySettings?.invoice_show_registration ||
          companySettings?.invoice_show_court ||
          companySettings?.invoice_show_directors ||
          companySettings?.invoice_show_contact) && (
          <div className="mt-2 text-xs text-gray-500">
            {companySettings.invoice_show_registration &&
              companySettings.registration_number && (
                <p>HRB: {companySettings.registration_number}</p>
              )}
            {companySettings.invoice_show_court &&
              companySettings.registration_court && (
                <p>Registergericht: {companySettings.registration_court}</p>
              )}
            {companySettings.invoice_show_directors &&
              companySettings.managing_directors && (
                <p>Geschäftsführer: {companySettings.managing_directors}</p>
              )}
            {companySettings.invoice_show_contact && (
              <>
                {companySettings.company_phone_1 && (
                  <p>Tel: {companySettings.company_phone_1}</p>
                )}
                {companySettings.company_email && (
                  <p>E-Mail: {companySettings.company_email}</p>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Invoice/Receipt/Credit Note Details */}
      <div className="text-right">
        <h3 className="mb-2 font-semibold text-gray-900">{getDetailsTitle()}</h3>
        <table className="ml-auto text-sm">
          <tbody>
            <tr>
              <td className="pr-4 text-gray-600">{getNumberLabel()}</td>
              <td className="font-medium text-gray-900">
                {invoice.invoice_number_formatted ||
                  `BA-${invoice.invoice_number}`}
              </td>
            </tr>
            <tr>
              <td className="pr-4 text-gray-600">Ausstellungsdatum:</td>
              <td className="font-medium text-gray-900">
                {format(new Date(invoice.issue_date), 'dd.MM.yyyy', {
                  locale: de,
                })}
              </td>
            </tr>
            {/* Only show due date for invoices (not receipts or credit notes) */}
            {!isReceipt && !isCreditNote && (
              <tr>
                <td className="pr-4 text-gray-600">Fälligkeitsdatum:</td>
                <td className="font-medium text-gray-900">
                  {format(new Date(invoice.due_date), 'dd.MM.yyyy', { locale: de })}
                </td>
              </tr>
            )}
            {/* For receipts, show payment date */}
            {isReceipt && invoice.paid_at && (
              <tr>
                <td className="pr-4 text-gray-600">Zahlungsdatum:</td>
                <td className="font-medium text-gray-900">
                  {format(new Date(invoice.paid_at), 'dd.MM.yyyy', { locale: de })}
                </td>
              </tr>
            )}
            {invoice.delivery_date && (
              <tr>
                <td className="pr-4 text-gray-600">Leistungsdatum:</td>
                <td className="font-medium text-gray-900">
                  {format(new Date(invoice.delivery_date), 'dd.MM.yyyy', {
                    locale: de,
                  })}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * Get the salutation for the invoice customer.
 * Uses the salutation field if available, otherwise derives from gender.
 * Returns German accusative case: "Herrn" (not "Herr") for letters.
 */
const getSalutation = (customer: {
  salutation?: string | null;
  gender?: string | null;
}): string | null => {
  // First, check if we have an explicit salutation
  if (customer.salutation) {
    const sal = customer.salutation.toLowerCase().trim();
    // Convert to accusative case for letter format
    if (sal === 'herr' || sal === 'herrn') return 'Herrn';
    if (sal === 'frau') return 'Frau';
    // Return as-is for other values (e.g., "Divers", custom titles)
    return customer.salutation;
  }

  // Fall back to gender field if available
  if (customer.gender) {
    const gender = customer.gender.toLowerCase().trim();
    // Support various gender formats
    if (
      gender === 'male' ||
      gender === 'm' ||
      gender === 'männlich' ||
      gender === 'mann'
    ) {
      return 'Herrn';
    }
    if (
      gender === 'female' ||
      gender === 'f' ||
      gender === 'weiblich' ||
      gender === 'frau'
    ) {
      return 'Frau';
    }
  }

  // No salutation available
  return null;
};

const CustomerAddressBlock = ({
  invoice,
  epcQrData,
  showQrCode,
}: {
  invoice: TrainingInvoiceWithRelations;
  epcQrData?: string | null;
  showQrCode?: boolean;
}) => {
  const customer = invoice.student || invoice.benefactor;
  const isStudent = !!invoice.student;

  if (!customer) {
    return null;
  }

  const salutation = getSalutation(customer);

  return (
    <div className="mt-8 flex items-start justify-between">
      {/* Customer Details - Left side */}
      <div className="text-sm">
        {salutation && <p className="text-gray-500">{salutation}</p>}
        <p className="font-medium text-gray-900">
          {customer.first_name} {customer.last_name}
        </p>
        {/* Customer Address - legally required (§14 UStG) */}
        {customer.address && (
          <p className="text-gray-600">{customer.address}</p>
        )}
        {(customer.postcode || customer.city) && (
          <p className="text-gray-600">
            {[customer.postcode, customer.city].filter(Boolean).join(' ')}
          </p>
        )}
        {customer.email && <p className="text-gray-600">{customer.email}</p>}
        {/* Customer Number */}
        <p className="mt-2 text-xs text-gray-500">
          {isStudent ? 'Kundennummer' : 'Kostenträger-Nr.'}: {customer.id}
        </p>
      </div>

      {/* EPC QR Code - Right side */}
      {showQrCode && epcQrData && (
        <div className="flex flex-col items-center">
          <div className="rounded border border-gray-200 bg-gray-0 p-2">
            <QRCodeSVG
              value={epcQrData}
              size={100}
              level="M"
              bgColor="#ffffff"
              fgColor="#000000"
            />
          </div>
          <p className="mt-1 text-center text-[10px] text-gray-500">
            Scannen zum Bezahlen
          </p>
        </div>
      )}
    </div>
  );
};

const InvoiceLineItemsTable = ({
  invoice,
}: {
  invoice: TrainingInvoiceWithRelations;
}) => {
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;

  // Determine items to display: use invoice_line_items if available, otherwise fall back to credit_transactions
  const hasLineItems = invoice.invoice_line_items && invoice.invoice_line_items.length > 0;
  const displayItems = React.useMemo(() => {
    if (hasLineItems) {
      return invoice.invoice_line_items.map((item, index) => {
        const lineTotal = parseFloat(String(item.line_total ?? item.total ?? 0));
        const lineTax = parseFloat(String(item.line_tax ?? 0));
        const absLineTotal = isCreditNote ? Math.abs(lineTotal) : lineTotal;
        const absLineTax = isCreditNote ? Math.abs(lineTax) : lineTax;
        const lineGross = (isReceipt || isCreditNote) ? absLineTotal + absLineTax : lineTotal;
        const quantity = Math.abs(item.quantity || 1);
        const unitGross = (isReceipt || isCreditNote) ? lineGross / quantity : parseFloat(String(item.unit_price ?? 0));

        return {
          id: item.id || `line-${index}`,
          description: item.description,
          quantity,
          unitPrice: unitGross,
          total: lineGross,
        };
      });
    }

    // Fallback to credit_transactions (for backwards compatibility with legacy invoices)
    if (invoice.credit_transactions && invoice.credit_transactions.length > 0) {
      return invoice.credit_transactions.map((tx, index) => {
        const amount = Math.abs(parseFloat(String(tx.amount)));
        return {
          id: tx.id || `tx-${index}`,
          description: tx.description || 'Zahlung',
          quantity: 1,
          unitPrice: amount,
          total: amount,
        };
      });
    }

    return [];
  }, [invoice.invoice_line_items, invoice.credit_transactions, hasLineItems, isReceipt, isCreditNote]);

  return (
    <div className="mt-8">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-gray-300 bg-gray-50">
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
              Beschreibung
            </th>
            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">
              Menge
            </th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
              Einzelpreis
            </th>
            <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
              Gesamt
            </th>
          </tr>
        </thead>
        <tbody>
          {displayItems.map((item) => (
            <tr key={item.id} className="border-b border-gray-200">
              <td className="px-4 py-3 text-sm text-gray-700">
                {item.description}
              </td>
              <td className="px-4 py-3 text-center text-sm text-gray-700">
                {item.quantity}
              </td>
              <td className="px-4 py-3 text-right text-sm text-gray-700">
                {convertToDecimalPlaces(item.unitPrice)} €
              </td>
              <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                {convertToDecimalPlaces(item.total)} €
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const InvoiceTotals = ({
  invoice,
}: {
  invoice: TrainingInvoiceWithRelations;
}) => {
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;

  // Group line items by tax rate and calculate subtotals
  const taxGroups = React.useMemo(() => {
    const groups: Record<number, { subtotal: number; taxAmount: number }> = {};

    invoice.invoice_line_items?.forEach((item) => {
      // Parse values as floats since API may return Decimal as string
      const rate = parseFloat(String(item.tax_rate ?? 0.19));
      if (!groups[rate]) {
        groups[rate] = { subtotal: 0, taxAmount: 0 };
      }
      // Use line_total (API field) with fallback to total (backwards compatibility)
      const itemTotal = parseFloat(String(item.line_total ?? item.total ?? 0));
      const lineSubtotal = Math.abs(itemTotal) / (1 + rate); // Net amount (abs for credit notes)
      const lineTax = Math.abs(itemTotal) - lineSubtotal;
      groups[rate].subtotal += lineSubtotal;
      groups[rate].taxAmount += lineTax;
    });

    // Sort by tax rate descending (19% first, then 7%, etc.)
    return Object.entries(groups)
      .map(([rate, values]) => ({
        rate: parseFloat(rate),
        percentage: (parseFloat(rate) * 100).toFixed(0),
        ...values,
      }))
      .sort((a, b) => b.rate - a.rate);
  }, [invoice.invoice_line_items]);

  // Check if there are multiple tax rates
  const hasMultipleTaxRates = taxGroups.length > 1;

  // Get appropriate label for total based on document type
  const getTotalLabel = () => {
    if (isCreditNote) return 'Erstattungsbetrag';
    if (isReceipt) return 'Erhaltener Betrag';
    return 'Gesamtsumme';
  };

  // For credit notes, show absolute values (remove negative sign)
  const displayAmount = (amount: number) => {
    const absAmount = isCreditNote ? Math.abs(amount) : amount;
    return convertToDecimalPlaces(absAmount);
  };

  // For receipts (prepayments) and credit notes (refunds), don't show VAT breakdown - just show total
  // Prepayments and refunds are not taxable transactions in Germany
  if (isReceipt || isCreditNote) {
    return (
      <div className="mt-6 flex justify-end">
        <table className="text-sm">
          <tbody>
            <tr className="border-t-2 border-gray-300">
              <td className="px-4 py-3 font-semibold text-gray-900">{getTotalLabel()}</td>
              <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
                {displayAmount(invoice.total_amount)} €
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="mt-6 flex justify-end">
      <table className="text-sm">
        <tbody>
          {hasMultipleTaxRates ? (
            // Show grouped tax rates
            <>
              {taxGroups.map((group) => (
                <React.Fragment key={group.rate}>
                  <tr>
                    <td className="px-4 py-1 text-gray-600">
                      Nettobetrag ({group.percentage}%)
                    </td>
                    <td className="px-4 py-1 text-right font-medium text-gray-900">
                      {convertToDecimalPlaces(group.subtotal)} €
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-1 text-gray-600">
                      MwSt. ({group.percentage}%)
                    </td>
                    <td className="px-4 py-1 text-right font-medium text-gray-900">
                      {convertToDecimalPlaces(group.taxAmount)} €
                    </td>
                  </tr>
                </React.Fragment>
              ))}
              <tr>
                <td className="px-4 py-2 text-gray-600">Zwischensumme (netto)</td>
                <td className="px-4 py-2 text-right font-medium text-gray-900">
                  {displayAmount(invoice.subtotal)} €
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-gray-600">MwSt. gesamt</td>
                <td className="px-4 py-2 text-right font-medium text-gray-900">
                  {displayAmount(invoice.tax_amount)} €
                </td>
              </tr>
            </>
          ) : (
            // Show single tax rate (original format)
            <>
              <tr>
                <td className="px-4 py-2 text-gray-600">Zwischensumme</td>
                <td className="px-4 py-2 text-right font-medium text-gray-900">
                  {displayAmount(invoice.subtotal)} €
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-gray-600">
                  MwSt. ({taxGroups[0]?.percentage || '19'}%)
                </td>
                <td className="px-4 py-2 text-right font-medium text-gray-900">
                  {displayAmount(invoice.tax_amount)} €
                </td>
              </tr>
            </>
          )}
          <tr className="border-t-2 border-gray-300">
            <td className="px-4 py-3 font-semibold text-gray-900">{getTotalLabel()}</td>
            <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
              {displayAmount(invoice.total_amount)} €
            </td>
          </tr>
          {/* Payment info - only for regular invoices, not credit notes or receipts */}
          {!isCreditNote && !isReceipt && (
            <>
              {/* Amount Paid - show if any payments made */}
              {invoice.amount_paid > 0 && (
                <tr>
                  <td className="px-4 py-2 text-gray-600">Bereits bezahlt</td>
                  <td className="px-4 py-2 text-right font-medium text-green-700">
                    - {convertToDecimalPlaces(invoice.amount_paid)} €
                  </td>
                </tr>
              )}
              {/* Balance Due - show if there's remaining balance and payments were made */}
              {invoice.amount_paid > 0 && invoice.balance_due > 0 && (
                <tr className="border-t border-gray-200">
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    Offener Betrag
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-red-600">
                    {convertToDecimalPlaces(invoice.balance_due)} €
                  </td>
                </tr>
              )}
              {/* Fully Paid indicator */}
              {invoice.amount_paid > 0 && invoice.balance_due <= 0 && (
                <tr className="border-t border-gray-200">
                  <td className="px-4 py-3 font-semibold text-gray-900">
                    Offener Betrag
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-green-600">
                    0,00 €
                  </td>
                </tr>
              )}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
};

const BankDetailsSection = ({
  invoice,
  companySettings,
}: {
  invoice: TrainingInvoiceWithRelations;
  companySettings?: TCompanySettings;
}) => {
  const openingHours = formatOpeningHours(companySettings);
  // Only show weekdays that are open
  const weekdayHours = openingHours.filter((h) => h.isOpen).slice(0, 5);

  // Payment reference (Verwendungszweck) - use invoice number
  const paymentReference =
    invoice.invoice_number_formatted || `RE-${invoice.invoice_number}`;

  return (
    <div className="mt-8 grid grid-cols-2 gap-8 border-t border-gray-200 pt-6">
      {/* Bank Details */}
      <div>
        <h3 className="mb-2 font-semibold text-gray-900">Bankverbindung</h3>
        <table className="text-sm">
          <tbody>
            {companySettings?.bank_name && (
              <tr>
                <td className="pr-4 text-gray-600">Bank:</td>
                <td className="text-gray-900">{companySettings.bank_name}</td>
              </tr>
            )}
            {companySettings?.bank_bic && (
              <tr>
                <td className="pr-4 text-gray-600">BIC:</td>
                <td className="text-gray-900">{companySettings.bank_bic}</td>
              </tr>
            )}
            {companySettings?.bank_iban && (
              <tr>
                <td className="pr-4 text-gray-600">IBAN:</td>
                <td className="text-gray-900">{companySettings.bank_iban}</td>
              </tr>
            )}
            {companySettings?.bank_account_holder && (
              <tr>
                <td className="pr-4 text-gray-600">Kontoinhaber:</td>
                <td className="text-gray-900">
                  {companySettings.bank_account_holder}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {/* Payment Reference */}
        <div className="mt-4">
          <div className="rounded border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-medium text-gray-600">
              Verwendungszweck:
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-gray-900">
              {paymentReference}
            </p>
          </div>
        </div>
      </div>

      {/* Office Hours */}
      <div className="text-right">
        <h3 className="mb-2 font-semibold text-gray-900">Sprechzeiten</h3>
        <table className="ml-auto text-sm">
          <tbody>
            {weekdayHours.length > 0 ? (
              weekdayHours.map((hour) => (
                <tr key={hour.day}>
                  <td className="pr-4 text-right text-gray-600">{hour.day}:</td>
                  <td className="text-right text-gray-900">{hour.hours}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="text-right italic text-gray-500">
                  Keine Sprechzeiten konfiguriert
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const InvoiceFooter = ({
  invoice,
  companySettings,
}: {
  invoice: TrainingInvoiceWithRelations;
  companySettings?: TCompanySettings;
}) => {
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;

  // Use configurable settings or defaults
  const paymentTermsDays = companySettings?.invoice_payment_terms_days ?? 14;
  const footerText =
    companySettings?.invoice_footer_text || 'Vielen Dank für Ihr Vertrauen!';

  // Different text for receipts, credit notes vs invoices
  const getTermsText = () => {
    if (isReceipt) {
      return 'Diese Quittung bestätigt den Erhalt der oben genannten Zahlung als Vorauszahlung auf Ihr Guthaben-Konto. Bitte bewahren Sie dieses Dokument für Ihre Unterlagen auf.';
    }
    if (isCreditNote) {
      return 'Diese Gutschrift dokumentiert die Erstattung des oben genannten Betrages. Der Betrag wurde Ihrem Kundenkonto gutgeschrieben und kann für zukünftige Leistungen verwendet oder auf Wunsch ausgezahlt werden.';
    }
    return (
      companySettings?.invoice_terms_conditions ||
      'Bitte begleichen Sie den Rechnungsbetrag unter Angabe der Rechnungsnummer innerhalb der angegebenen Zahlungsfrist. Es gelten unsere Allgemeinen Geschäftsbedingungen, die auf Anfrage gerne zugesandt werden. Bei Fragen zur Rechnung stehen wir Ihnen gerne zur Verfügung.'
    );
  };

  const getLegalDisclaimer = () => {
    if (isReceipt) {
      // Prepayments are not taxable - VAT is due when service is rendered
      return 'Vorauszahlungen sind keine umsatzsteuerpflichtigen Leistungen. Die Umsatzsteuer wird bei Erbringung der jeweiligen Leistung ausgewiesen.';
    }
    if (isCreditNote) {
      // Refunds of prepayments are not taxable - same as prepayments
      return 'Erstattungen von Vorauszahlungen sind keine umsatzsteuerpflichtigen Vorgänge. Die Umsatzsteuer wird erst bei Erbringung der jeweiligen Leistung ausgewiesen.';
    }
    return (
      companySettings?.invoice_legal_disclaimer ||
      'Diese Rechnung wurde erstellt gemäß §14 UStG.'
    );
  };

  return (
    <div className="mt-8 border-t border-gray-200 pt-6">
      <h3 className="mb-2 font-semibold text-gray-900">
        {isReceipt || isCreditNote ? 'Hinweise' : 'Hinweise / Allgemeine Geschäftsbedingungen'}
      </h3>
      <p className="text-xs text-gray-500">{getTermsText()}</p>
      <p className="mt-2 text-xs text-gray-400">{getLegalDisclaimer()}</p>

      <div className="mt-6 border-t border-gray-100 pt-4 text-center">
        <p className="text-sm font-medium text-gray-700">
          {isCreditNote ? 'Vielen Dank für Ihr Verständnis!' : footerText}
        </p>
        {/* Only show payment terms for invoices (not receipts or credit notes) */}
        {!isReceipt && !isCreditNote && (
          <p className="mt-1 text-xs text-gray-500">
            Zahlungsbedingungen: Zahlung fällig innerhalb von {paymentTermsDays}{' '}
            Tagen
          </p>
        )}
        {/* Receipt confirmation text */}
        {isReceipt && (
          <p className="mt-1 text-xs text-green-600">
            ✓ Zahlung erhalten und verbucht
          </p>
        )}
        {/* Credit note confirmation text */}
        {isCreditNote && (
          <p className="mt-1 text-xs text-amber-600">
            ↺ Erstattung verarbeitet und verbucht
          </p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// CSS STYLES FOR LIGHT MODE (force light appearance in dark mode)
// ============================================================================

const invoiceLightModeStyles = `
  .invoice-document,
  .invoice-document * {
    color-scheme: light !important;
  }
  .invoice-document {
    --invoice-bg: #ffffff;
    --invoice-bg-subtle: #f9fafb;
    --invoice-border: #e5e7eb;
    --invoice-border-strong: #d1d5db;
    --invoice-text: #111827;
    --invoice-text-secondary: #4b5563;
    --invoice-text-muted: #6b7280;
    --invoice-text-faint: #9ca3af;
  }
  .invoice-document .bg-gray-0 { background-color: var(--invoice-bg) !important; }
  .invoice-document .bg-gray-50 { background-color: var(--invoice-bg-subtle) !important; }
  .invoice-document .border-gray-100 { border-color: #f3f4f6 !important; }
  .invoice-document .border-gray-200 { border-color: var(--invoice-border) !important; }
  .invoice-document .border-gray-300 { border-color: var(--invoice-border-strong) !important; }
  .invoice-document .text-gray-900 { color: var(--invoice-text) !important; }
  .invoice-document .text-gray-700 { color: var(--invoice-text-secondary) !important; }
  .invoice-document .text-gray-600 { color: var(--invoice-text-muted) !important; }
  .invoice-document .text-gray-500 { color: var(--invoice-text-muted) !important; }
  .invoice-document .text-gray-400 { color: var(--invoice-text-faint) !important; }
`;

// ============================================================================
// STACKED MODAL CONTENT COMPONENT
// ============================================================================

const InvoiceViewContent: React.FC<InvoiceViewContentProps> = ({
  invoice: initialInvoice,
  onClose,
}) => {
  const t = useTranslations('invoice');
  const { closeModal } = useStackedModal();
  const downloadPdf = useDownloadInvoicePdf();
  const { data: companySettings } = useCompanySettings();

  // Fetch full invoice details (including line items)
  const { data: fullInvoice, isLoading: isLoadingInvoice } = useInvoice(initialInvoice.id);

  // Use fetched invoice if available, otherwise fall back to initial
  const invoice = fullInvoice || initialInvoice;

  // Determine document type for labels and filenames
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;

  // Get the appropriate modal title based on document type
  const getModalTitle = () => {
    if (isReceipt) return 'Quittung anzeigen';
    if (isCreditNote) return 'Gutschrift anzeigen';
    return 'Rechnung anzeigen';
  };

  const handleDownloadPdf = useCallback(() => {
    const prefix = isReceipt ? 'Quittung' : isCreditNote ? 'Gutschrift' : 'Rechnung';
    downloadPdf.mutate({
      invoiceId: invoice.id,
      filename: `${prefix}-${
        invoice.invoice_number_formatted || invoice.invoice_number
      }.pdf`,
    });
  }, [downloadPdf, invoice.id, invoice.invoice_number_formatted, invoice.invoice_number, isReceipt, isCreditNote]);

  const handleClose = useCallback(() => {
    closeModal();
    onClose();
  }, [closeModal, onClose]);

  const handlePrint = useCallback(() => {
    // Get the invoice document element
    const invoiceElement = document.querySelector('.invoice-document');
    if (!invoiceElement) return;

    // Get the document title based on type
    const prefix = isReceipt ? 'Quittung' : isCreditNote ? 'Gutschrift' : 'Rechnung';
    const docNumber = invoice.invoice_number_formatted || invoice.invoice_number;

    // Create a hidden iframe for printing (no new window/tab)
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';
    iframe.style.left = '-9999px';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
      document.body.removeChild(iframe);
      return;
    }

    // Write the print content to the iframe
    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${prefix} ${docNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              color: #111827;
              background: white;
              padding: 20px;
            }
            .invoice-document {
              max-width: 800px;
              margin: 0 auto;
              min-height: 100%;
              display: flex;
              flex-direction: column;
            }
            .invoice-content { flex: 1; }
            .invoice-footer-section { margin-top: auto; }
            table { border-collapse: collapse; width: 100%; }
            th, td { padding: 8px 12px; text-align: left; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-bold { font-weight: 700; }
            .font-semibold { font-weight: 600; }
            .font-medium { font-weight: 500; }
            .text-sm { font-size: 0.875rem; }
            .text-xs { font-size: 0.75rem; }
            .text-lg { font-size: 1.125rem; }
            .text-3xl { font-size: 1.875rem; }
            .border-b { border-bottom: 1px solid #e5e7eb; }
            .border-t { border-top: 1px solid #e5e7eb; }
            .border-t-2 { border-top: 2px solid #d1d5db; }
            .bg-gray-50 { background-color: #f9fafb; }
            .text-gray-600 { color: #4b5563; }
            .text-gray-500 { color: #6b7280; }
            .text-gray-400 { color: #9ca3af; }
            .text-gray-700 { color: #374151; }
            .text-gray-900 { color: #111827; }
            .text-green-600 { color: #16a34a; }
            .text-green-700 { color: #15803d; }
            .text-amber-600 { color: #d97706; }
            .text-red-600 { color: #dc2626; }
            .rounded-full { border-radius: 9999px; }
            .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
            .px-4 { padding-left: 1rem; padding-right: 1rem; }
            .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
            .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
            .py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
            .mt-1 { margin-top: 0.25rem; }
            .mt-2 { margin-top: 0.5rem; }
            .mt-4 { margin-top: 1rem; }
            .mt-6 { margin-top: 1.5rem; }
            .mt-8 { margin-top: 2rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-6 { margin-bottom: 1.5rem; }
            .pb-6 { padding-bottom: 1.5rem; }
            .pt-4 { padding-top: 1rem; }
            .pt-6 { padding-top: 1.5rem; }
            .pr-4 { padding-right: 1rem; }
            .p-3 { padding: 0.75rem; }
            .gap-8 { gap: 2rem; }
            .grid { display: grid; }
            .grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            .flex { display: flex; }
            .flex-col { flex-direction: column; }
            .flex-shrink-0 { flex-shrink: 0; }
            .justify-between { justify-content: space-between; }
            .justify-end { justify-content: flex-end; }
            .items-start { align-items: flex-start; }
            .items-center { align-items: center; }
            .ml-auto { margin-left: auto; }
            .rounded { border-radius: 0.25rem; }
            .border { border-width: 1px; }
            .border-gray-200 { border-color: #e5e7eb; }
            img { max-width: 180px; height: auto; }
            @media print {
              /* Remove browser headers/footers by setting page margin to 0 */
              @page {
                margin: 0;
                size: A4;
              }
              /* Add padding to body instead for content margins */
              body {
                padding: 15mm;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .invoice-document {
                min-height: calc(297mm - 30mm); /* A4 height minus margins */
              }
            }
          </style>
        </head>
        <body>
          ${invoiceElement.outerHTML}
        </body>
      </html>
    `);
    iframeDoc.close();

    // Wait for content to load, then print
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();

      // Remove iframe after printing
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  }, [invoice.invoice_number_formatted, invoice.invoice_number, isReceipt, isCreditNote]);

  const canDownloadPdf = invoice.status !== InvoiceStatus.DRAFT;

  // Show loading state while fetching full invoice
  if (isLoadingInvoice && !fullInvoice) {
    return (
      <div className="flex min-h-[85vh] w-full items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // Generate EPC QR Code data for easy bank transfer
  const paymentReference =
    invoice.invoice_number_formatted || `RE-${invoice.invoice_number}`;
  const balanceDue = parseFloat(String(invoice.balance_due || 0));
  const totalAmount = parseFloat(String(invoice.total_amount || 0));
  const paymentAmount = balanceDue > 0 ? balanceDue : totalAmount;

  const epcQrData =
    companySettings?.bank_iban && companySettings?.bank_account_holder
      ? generateEpcQrData(
          companySettings.bank_iban,
          companySettings.bank_bic || '',
          companySettings.bank_account_holder,
          paymentAmount,
          paymentReference
        )
      : null;

  // Only show QR code if there's an amount to pay, bank details are configured,
  // and it's not a receipt (payment already confirmed) or credit note
  const showQrCode =
    !!epcQrData &&
    paymentAmount > 0 &&
    invoice.status !== InvoiceStatus.PAID &&
    invoice.status !== InvoiceStatus.VOIDED &&
    !isReceipt &&
    !isCreditNote;

  // Show bank details section only for invoices (not receipts or credit notes)
  const showBankDetails = !isReceipt && !isCreditNote;

  return (
    <div className="flex max-h-[95vh] flex-col">
      {/* Force light mode styling for invoice document */}
      <style>{invoiceLightModeStyles}</style>

      {/* Header - Fixed */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
        <span className="text-lg font-semibold">{getModalTitle()}</span>
        <div className="flex items-center gap-3">
          {canDownloadPdf && (
            <Button
              onClick={handleDownloadPdf}
              disabled={downloadPdf.isLoading}
              size="sm"
            >
              <PiDownload className="mr-2 h-4 w-4" />
              {downloadPdf.isLoading
                ? t('actions.downloading')
                : t('actions.downloadPdf')}
            </Button>
          )}
          <Button variant="outline" onClick={handlePrint} size="sm">
            <PiPrinter className="mr-2 h-4 w-4" />
            {t('actions.print')}
          </Button>
          <Button variant="outline" onClick={handleClose} size="sm">
            <PiX className="mr-2 h-4 w-4" />
            {t('view.close')}
          </Button>
        </div>
      </div>

      {/* Invoice Content - Scrollable area */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {/* PDF-like Invoice Document - German only, always light mode */}
        <div
          className="invoice-document mx-auto flex min-h-[900px] max-w-[800px] flex-col rounded-lg border p-8 shadow-sm"
          style={{
            backgroundColor: '#ffffff',
            color: '#111827',
            borderColor: '#e5e7eb',
            colorScheme: 'light',
          }}
        >
          {/* Main content section */}
          <div className="invoice-content flex-1">
            <InvoiceHeader invoice={invoice} companySettings={companySettings} />
            <InvoiceMetaSection
              invoice={invoice}
              companySettings={companySettings}
            />
            <CustomerAddressBlock invoice={invoice} epcQrData={epcQrData} showQrCode={showQrCode} />
            <InvoiceLineItemsTable invoice={invoice} />
            <InvoiceTotals invoice={invoice} />
            {showBankDetails && (
              <BankDetailsSection invoice={invoice} companySettings={companySettings} />
            )}
          </div>
          {/* Footer section - always at bottom */}
          <div className="invoice-footer-section mt-auto">
            <InvoiceFooter invoice={invoice} companySettings={companySettings} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HOOK TO OPEN INVOICE VIEW MODAL
// ============================================================================

export const useInvoiceViewModal = () => {
  const { openModal, closeModal } = useStackedModal();

  const openInvoiceView = useCallback(
    (invoice: TrainingInvoiceWithRelations, onClose?: () => void) => {
      openModal(
        <InvoiceViewContent invoice={invoice} onClose={onClose || (() => {})} />,
        {
          size: '4xl',
          scrollBehavior: 'inside',
          noPadding: true,
          className: 'min-h-[85vh] max-h-[95vh]',
        }
      );
    },
    [openModal]
  );

  return { openInvoiceView, closeInvoiceView: closeModal };
};

// ============================================================================
// DEFAULT EXPORT (for backwards compatibility)
// ============================================================================

export default InvoiceViewContent;
