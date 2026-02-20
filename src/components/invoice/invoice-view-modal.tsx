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
import {
  useDownloadInvoicePdf,
  usePrintInvoicePdf,
  useInvoice,
} from '@/hooks/api/use-invoice-lifecycle';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import {
  useCompanySettings,
  formatOpeningHours,
} from '@/hooks/api/use-company-settings';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { convertToDecimalPlaces } from '@/utils/convertToDecimalPlaces';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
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
 * Check if invoice status is voided (handles both "VOID" and "VOIDED" from API)
 */
const isInvoiceVoided = (status: InvoiceStatus | string): boolean => {
  return status === InvoiceStatus.VOIDED || (status as string) === 'VOID';
};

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
  if (invoiceType === InvoiceType.CREDIT_NOTE && isInvoiceVoided(status)) {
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

  // Handle both "VOID" and "VOIDED" status values from API
  if (isInvoiceVoided(status)) {
    return {
      label: 'STORNIERT',
      bgColor: '#fecaca', // red-200 - matches PDF template
      textColor: '#991b1b', // red-800 - matches PDF template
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
        bgColor: '#fecaca', // red-200 - matches PDF template
        textColor: '#991b1b', // red-800 - matches PDF template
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

/**
 * Advance payment banner component - shown for advance payment invoices (matches PDF template)
 */
const AdvancePaymentBanner = () => (
  <div
    className="mb-6 rounded-lg border p-3 text-center text-sm font-medium"
    style={{
      backgroundColor: '#fef3c7', // amber-100
      borderColor: '#fbbf24', // amber-400
      color: '#92400e', // amber-800
    }}
  >
    Vorauszahlung – Zahlung vor Leistungserbringung
  </div>
);

/**
 * STORNIERT watermark component - diagonal watermark for voided invoices (matches PDF template exactly)
 * Backend CSS: position fixed/absolute, top 50%, left 50%, transform translate(-50%, -50%) rotate(-45deg),
 * font-size 100px, font-weight bold, color rgba(220, 53, 69, 0.2), letter-spacing 10px, white-space nowrap, user-select none
 */
const VoidedWatermark = () => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 1000,
      overflow: 'hidden',
    }}
  >
    <span
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%) rotate(-45deg)',
        fontSize: '100px',
        fontWeight: 'bold',
        color: 'rgba(220, 53, 69, 0.2)',
        textTransform: 'uppercase',
        letterSpacing: '10px',
        whiteSpace: 'nowrap',
        userSelect: 'none',
      }}
    >
      STORNIERT
    </span>
  </div>
);

/**
 * Void info section - shows cancellation details for voided invoices (matches PDF template exactly)
 * Styling from backend: margin-top: 16px, padding: 16px, bg: #fef2f2, border: 1px solid #fecaca, border-radius: 8px
 */
const VoidInfoSection = ({
  voidedAt,
  voidReason,
}: {
  voidedAt: string | null;
  voidReason: string | null;
}) => {
  return (
    <div
      style={{
        marginTop: '16px',
        padding: '16px',
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '8px',
      }}
    >
      <p
        style={{
          fontSize: '12px',
          fontWeight: 600,
          color: '#991b1b',
          marginBottom: '4px',
        }}
      >
        Stornierungsinformation
      </p>
      <p
        style={{
          fontSize: '14px',
          color: '#7f1d1d',
        }}
      >
        {voidedAt ? (
          <>
            Storniert am:{' '}
            {format(new Date(voidedAt), 'dd.MM.yyyy', { locale: de })}
            {voidReason && (
              <>
                <br />
                Grund: {voidReason}
              </>
            )}
          </>
        ) : (
          <>
            Diese Rechnung wurde storniert.
            {voidReason && (
              <>
                <br />
                Grund: {voidReason}
              </>
            )}
          </>
        )}
      </p>
    </div>
  );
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
  const isVoided = isInvoiceVoided(invoice.status);
  const isAdvancePayment = invoice.invoice_type === InvoiceType.ADVANCE_PAYMENT;

  return (
    <>
      {/* Advance payment banner */}
      {isAdvancePayment && !isVoided && <AdvancePaymentBanner />}

      <div className="flex items-start justify-between border-b border-gray-200 pb-4">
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
            <p className="text-xl font-semibold text-gray-1000">
              {companySettings?.company_name || 'Firmenname'}
            </p>
          )}
        </div>

        {/* Invoice Title and Status */}
        <div className="text-right">
          <h1
            className="text-2xl font-bold"
            style={{
              color: isVoided
                ? '#dc2626' // red-600 for voided
                : isReceipt
                ? '#16a34a' // green-600 for receipts
                : isCreditNote
                ? '#f59e0b' // amber-500 for credit notes
                : '#2563eb', // blue-600 for regular invoices - matches PDF template
            }}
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
    </>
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
  const customer = invoice.student || invoice.benefactor;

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
    <div className="mt-4 grid grid-cols-2 gap-5">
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
        <h3 className="mb-2 font-semibold text-gray-900">
          {getDetailsTitle()}
        </h3>
        <table className="ml-auto text-sm">
          <tbody>
            {/* Field order matches PDF: Nummer → Kundennummer → Datum → Leistungsdatum → Fälligkeitsdatum */}
            <tr>
              <td className="pr-4 text-gray-600">{getNumberLabel()}</td>
              <td className="font-medium text-gray-900">
                {invoice.invoice_number_formatted ||
                  `BA-${invoice.invoice_number}`}
              </td>
            </tr>
            {/* Customer Number - matches PDF template placement */}
            {customer && (
              <tr>
                <td className="pr-4 text-gray-600">Kundennummer:</td>
                <td className="font-medium text-gray-900">{customer.id}</td>
              </tr>
            )}
            <tr>
              <td className="pr-4 text-gray-600">
                {isReceipt
                  ? 'Quittungsdatum:'
                  : isCreditNote
                  ? 'Gutschriftdatum:'
                  : 'Rechnungsdatum:'}
              </td>
              <td className="font-medium text-gray-900">
                {format(new Date(invoice.issue_date), 'dd.MM.yyyy', {
                  locale: de,
                })}
              </td>
            </tr>
            {/* Leistungsdatum - shown before due date as per PDF template */}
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
            {/* Only show due date for invoices (not receipts or credit notes) */}
            {!isReceipt && !isCreditNote && (
              <tr>
                <td className="pr-4 text-gray-600">Fälligkeitsdatum:</td>
                <td className="font-medium text-gray-900">
                  {format(new Date(invoice.due_date), 'dd.MM.yyyy', {
                    locale: de,
                  })}
                </td>
              </tr>
            )}
            {/* For receipts, show payment date */}
            {isReceipt && invoice.paid_at && (
              <tr>
                <td className="pr-4 text-gray-600">Zahlungsdatum:</td>
                <td className="font-medium text-gray-900">
                  {format(new Date(invoice.paid_at), 'dd.MM.yyyy', {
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

  const salutation =
    isStudent && invoice.student ? getSalutation(invoice.student) : null;

  // Student uses first_name + last_name, Benefactor uses name field
  const displayName = isStudent
    ? `${(customer as typeof invoice.student)?.first_name} ${(
        customer as typeof invoice.student
      )?.last_name}`
    : (customer as typeof invoice.benefactor)?.name;

  return (
    <div className="mt-5 flex items-start justify-between">
      {/* Customer Details - Left side */}
      <div className="text-sm">
        {salutation && <p className="text-gray-500">{salutation}</p>}
        <p className="font-medium text-gray-900">{displayName}</p>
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
  const hasLineItems =
    invoice.invoice_line_items && invoice.invoice_line_items.length > 0;
  const displayItems = React.useMemo(() => {
    if (hasLineItems) {
      return invoice.invoice_line_items.map((item, index) => {
        const lineTotal = parseFloat(
          String(item.line_total ?? item.total ?? 0)
        );
        const lineTax = parseFloat(String(item.line_tax ?? 0));
        const absLineTotal = isCreditNote ? Math.abs(lineTotal) : lineTotal;
        const absLineTax = isCreditNote ? Math.abs(lineTax) : lineTax;
        const lineGross =
          isReceipt || isCreditNote ? absLineTotal + absLineTax : lineTotal;
        const quantity = Math.abs(item.quantity || 1);
        const unitGross =
          isReceipt || isCreditNote
            ? lineGross / quantity
            : parseFloat(String(item.unit_price ?? 0));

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
  }, [
    invoice.invoice_line_items,
    invoice.credit_transactions,
    hasLineItems,
    isReceipt,
    isCreditNote,
  ]);

  return (
    <div className="mt-5">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b-2 border-gray-300 bg-gray-50">
            <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">
              Beschreibung
            </th>
            <th className="px-3 py-2 text-center text-sm font-semibold text-gray-700">
              Menge
            </th>
            <th className="px-3 py-2 text-right text-sm font-semibold text-gray-700">
              Einzelpreis
            </th>
            <th className="px-3 py-2 text-right text-sm font-semibold text-gray-700">
              Gesamt
            </th>
          </tr>
        </thead>
        <tbody>
          {displayItems.map((item) => (
            <tr key={item.id} className="border-b border-gray-200">
              <td className="px-3 py-2 text-sm text-gray-700">
                {item.description}
              </td>
              <td className="px-3 py-2 text-center text-sm text-gray-700">
                {item.quantity}
              </td>
              <td className="px-3 py-2 text-right text-sm text-gray-700">
                {convertToDecimalPlaces(item.unitPrice)} €
              </td>
              <td className="px-3 py-2 text-right text-sm font-medium text-gray-900">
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
      <div className="mt-4 flex justify-end">
        <table className="text-sm">
          <tbody>
            <tr className="border-t-2 border-gray-300">
              <td className="px-4 py-3 font-semibold text-gray-900">
                {getTotalLabel()}
              </td>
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
    <div className="mt-4 flex justify-end">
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
                <td className="px-4 py-2 text-gray-600">
                  Zwischensumme (netto)
                </td>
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
            <td className="px-4 py-3 font-semibold text-gray-900">
              {getTotalLabel()}
            </td>
            <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
              {displayAmount(invoice.total_amount)} €
            </td>
          </tr>
          {/* Amount Paid - shown if partial payment received */}
          {Number(invoice.amount_paid || 0) > 0 &&
            invoice.status !== InvoiceStatus.PAID && (
              <tr>
                <td className="px-4 py-2 text-gray-600">Bereits bezahlt</td>
                <td className="px-4 py-2 text-right font-medium text-green-600">
                  -{convertToDecimalPlaces(Number(invoice.amount_paid))} €
                </td>
              </tr>
            )}
          {/* Balance Due - shown if not fully paid */}
          {invoice.status !== InvoiceStatus.PAID &&
            !isInvoiceVoided(invoice.status) &&
            Number(invoice.balance_due || 0) > 0 && (
              <>
                <tr
                  className={
                    invoice.status === InvoiceStatus.OVERDUE
                      ? 'bg-red-50'
                      : 'bg-blue-50'
                  }
                >
                  <td
                    className={`px-4 py-3 font-semibold ${
                      invoice.status === InvoiceStatus.OVERDUE
                        ? 'text-red-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {invoice.status === InvoiceStatus.OVERDUE
                      ? 'Überfälliger Betrag'
                      : 'Offener Betrag'}
                  </td>
                  <td
                    className={`px-4 py-3 text-right text-lg font-bold ${
                      invoice.status === InvoiceStatus.OVERDUE
                        ? 'text-red-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {convertToDecimalPlaces(Number(invoice.balance_due))} €
                  </td>
                </tr>
                {invoice.due_date && (
                  <tr
                    className={
                      invoice.status === InvoiceStatus.OVERDUE
                        ? 'bg-red-50'
                        : 'bg-blue-50'
                    }
                  >
                    <td
                      colSpan={2}
                      className={`px-4 pb-3 text-right text-sm ${
                        invoice.status === InvoiceStatus.OVERDUE
                          ? 'text-red-600'
                          : 'text-blue-600'
                      }`}
                    >
                      Fällig bis{' '}
                      {format(new Date(invoice.due_date), 'dd.MM.yyyy', {
                        locale: de,
                      })}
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
  // Hide bank details if invoice is paid and setting is enabled
  const isPaid = invoice.status === InvoiceStatus.PAID;
  const hideBankWhenPaid =
    companySettings?.invoice_hide_bank_when_paid ?? false;

  if (isPaid && hideBankWhenPaid) {
    return null;
  }

  const openingHours = formatOpeningHours(companySettings);
  // Only show weekdays that are open
  const weekdayHours = openingHours.filter((h) => h.isOpen).slice(0, 5);

  // Payment reference (Verwendungszweck) - use invoice number
  const paymentReference =
    invoice.invoice_number_formatted || `RE-${invoice.invoice_number}`;

  // Format opening hours as compact string (e.g., "Mo-Fr: 09:00-17:00")
  const formatCompactHours = () => {
    if (weekdayHours.length === 0) return null;
    // Group consecutive days with same hours
    const groups: { days: string[]; hours: string }[] = [];
    weekdayHours.forEach((h) => {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.hours === h.hours) {
        lastGroup.days.push(h.day);
      } else {
        groups.push({ days: [h.day], hours: h.hours });
      }
    });
    return groups
      .map((g) => {
        const dayRange =
          g.days.length > 1
            ? `${g.days[0]}-${g.days[g.days.length - 1]}`
            : g.days[0];
        return `${dayRange}: ${g.hours}`;
      })
      .join(' | ');
  };

  const compactHours = formatCompactHours();

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
      {/* Compact horizontal layout */}
      <div className="flex flex-wrap items-start gap-x-6 gap-y-1 text-[12px]">
        {/* Bank details - inline (only show if bank info is configured) */}
        {(companySettings?.bank_account_holder || companySettings?.bank_iban || companySettings?.bank_name) && (
          <>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-gray-700">Bankverbindung:</span>
              {companySettings?.bank_account_holder && (
                <span className="text-gray-600">
                  {companySettings.bank_account_holder}
                </span>
              )}
              {companySettings?.bank_name && (
                <span className="text-gray-500">({companySettings.bank_name})</span>
              )}
            </div>
            {companySettings?.bank_iban && (
              <div className="flex items-center gap-1">
                <span className="text-gray-500">IBAN:</span>
                <span className="font-medium text-gray-700">
                  {companySettings.bank_iban}
                </span>
              </div>
            )}
            {companySettings?.bank_bic && (
              <div className="flex items-center gap-1">
                <span className="text-gray-500">BIC:</span>
                <span className="text-gray-700">{companySettings.bank_bic}</span>
              </div>
            )}
          </>
        )}
        <div className="flex items-center gap-1">
          <span className="text-gray-500">Verwendungszweck:</span>
          <span className="font-medium text-gray-700">{paymentReference}</span>
        </div>
      </div>
      {/* Opening hours - compact single line */}
      {compactHours && (
        <div className="mt-1 flex items-center gap-1 text-[11px]">
          <span className="font-medium text-gray-500">Öffnungszeiten:</span>
          <span className="text-gray-600">{compactHours}</span>
        </div>
      )}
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

  // Payment instructions (only for unpaid invoices)
  const paymentInstructions = companySettings?.invoice_payment_instructions;
  const showPaymentInstructions =
    !isReceipt &&
    !isCreditNote &&
    paymentInstructions &&
    invoice.status !== InvoiceStatus.PAID;

  return (
    <div className="mt-5 border-t border-gray-200 pt-4">
      <h3 className="mb-2 font-semibold text-gray-900">
        {isReceipt || isCreditNote
          ? 'Hinweise'
          : 'Hinweise / Allgemeine Geschäftsbedingungen'}
      </h3>
      <p className="text-xs text-gray-500">{getTermsText()}</p>
      {/* Payment instructions - only for unpaid invoices */}
      {showPaymentInstructions && (
        <p className="mt-2 text-xs text-gray-600">{paymentInstructions}</p>
      )}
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
  const printPdf = usePrintInvoicePdf();
  const { data: companySettings } = useCompanySettings();

  // Fetch full invoice details (including line items)
  const { data: fullInvoice, isLoading: isLoadingInvoice } = useInvoice(
    initialInvoice.id
  );

  // Use fetched invoice if available, otherwise fall back to initial
  const invoice = fullInvoice || initialInvoice;

  // Determine document type for labels and filenames
  const isReceipt = invoice.invoice_type === InvoiceType.RECEIPT;
  const isCreditNote = invoice.invoice_type === InvoiceType.CREDIT_NOTE;

  // Get the appropriate modal title based on document type
  const getModalTitle = () => {
    if (isReceipt) return t('view.receiptTitle');
    if (isCreditNote) return t('view.creditNoteTitle');
    return t('view.title');
  };

  const handleDownloadPdf = useCallback(() => {
    const prefix = isReceipt
      ? 'Quittung'
      : isCreditNote
      ? 'Gutschrift'
      : 'Rechnung';
    downloadPdf.mutate({
      invoiceId: invoice.id,
      filename: `${prefix}-${
        invoice.invoice_number_formatted || invoice.invoice_number
      }.pdf`,
    });
  }, [
    downloadPdf,
    invoice.id,
    invoice.invoice_number_formatted,
    invoice.invoice_number,
    isReceipt,
    isCreditNote,
  ]);

  const handleClose = useCallback(() => {
    closeModal();
    onClose();
  }, [closeModal, onClose]);

  const handlePrint = useCallback(() => {
    // Print using the PDF from API (same as download, ensures consistency)
    printPdf.mutate({ invoiceId: invoice.id });
  }, [printPdf, invoice.id]);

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
    !isInvoiceVoided(invoice.status) &&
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
              disabled={downloadPdf.isPending}
              size="sm"
            >
              <PiDownload className="mr-2 h-4 w-4" />
              {downloadPdf.isPending
                ? t('actions.downloading')
                : t('actions.downloadPdf')}
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handlePrint}
            size="sm"
            isLoading={printPdf.isPending}
          >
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
          className="invoice-document relative mx-auto flex min-h-[700px] max-w-[800px] flex-col rounded-lg border p-5 shadow-sm"
          style={{
            backgroundColor: '#ffffff',
            color: '#111827',
            borderColor: '#e5e7eb',
            colorScheme: 'light',
          }}
        >
          {/* STORNIERT Watermark for voided invoices */}
          {isInvoiceVoided(invoice.status) && <VoidedWatermark />}

          {/* Main content section */}
          <div className="invoice-content flex-1">
            <InvoiceHeader
              invoice={invoice}
              companySettings={companySettings}
            />
            <InvoiceMetaSection
              invoice={invoice}
              companySettings={companySettings}
            />
            <CustomerAddressBlock
              invoice={invoice}
              epcQrData={epcQrData}
              showQrCode={showQrCode}
            />
            <InvoiceLineItemsTable invoice={invoice} />
            <InvoiceTotals invoice={invoice} />

            {/* Void Info - shown for voided invoices (matches PDF template) */}
            {isInvoiceVoided(invoice.status) && (
              <VoidInfoSection
                voidedAt={invoice.voided_at}
                voidReason={invoice.void_reason}
              />
            )}

            {showBankDetails && (
              <BankDetailsSection
                invoice={invoice}
                companySettings={companySettings}
              />
            )}
          </div>
          {/* Footer section - always at bottom */}
          <div className="invoice-footer-section mt-auto">
            <InvoiceFooter
              invoice={invoice}
              companySettings={companySettings}
            />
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
        <InvoiceViewContent
          invoice={invoice}
          onClose={onClose || (() => {})}
        />,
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
