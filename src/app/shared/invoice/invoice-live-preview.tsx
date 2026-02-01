'use client';

import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { throttle } from 'lodash';
import { PiX } from 'react-icons/pi';
import { QRCodeSVG } from 'qrcode.react';
import { ActionIcon } from '@/components/ui/action-icon';
import { Text } from '@/components/ui/text';
import { SenderOption } from '@/data/api/helper/standalone/sender-preset-data';
import { Customer } from '@/data/api/helper/standalone/customer-data';
import { BankAccountOption } from '@/data/api/helper/standalone/bank-account-preset-data';
import cn from '@/utils/class-names';
import { formatCurrencyValue } from '@/utils/format-currency';

// ============================================================================
// TYPES
// ============================================================================

interface InvoiceItem {
  productId?: string;
  item: string;
  description?: string;
  quantity: number;
  price: number;
  taxRate?: number;
  discountPercent?: number;
}

interface InvoiceLivePreviewProps {
  // Sender info
  senderPreset: SenderOption | null;
  senderMode: 'preset' | 'custom';
  fromName?: string;
  fromPhone?: string;
  fromAddress?: string;
  // Branding
  logoUrl?: string;
  // Customer info
  customer: Customer | null;
  // Invoice details
  invoiceNumber?: string;
  createDate: Date;
  dueDate: Date;
  status: string;
  // Line items
  items: InvoiceItem[];
  // Totals
  shipping?: number;
  discount?: number;
  taxes?: number;
  // Notes
  notes?: string;
  paymentTerms?: string;
  // Bank account
  bankAccount?: BankAccountOption | null;
  // UI
  onClose?: () => void;
  showHeader?: boolean;
  className?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

// A4 dimensions in pixels at 96 DPI: 794px × 1123px
// We scale down to fit in the preview panel while maintaining aspect ratio
const A4_ASPECT_RATIO = 297 / 210; // ~1.414
const A4_BASE_WIDTH = 520; // Base width for the A4 preview document
const A4_PREVIEW_HEIGHT = Math.round(A4_BASE_WIDTH * A4_ASPECT_RATIO); // ~735px
const A4_PADDING = 36; // Padding inside each page
const A4_MAX_WIDTH = 700; // Maximum width for very wide screens

// Content height calculations (in pixels, matching the scaled document)
// Optimized for space efficiency while preventing overflow
const PAGE_CONTENT_HEIGHT = A4_PREVIEW_HEIGHT - A4_PADDING * 2; // ~663px usable
const HEADER_HEIGHT = 50; // Logo/title section + border + padding
const META_SECTION_HEIGHT = 65; // Sender address + invoice details (typically 3 lines each)
const CUSTOMER_SECTION_HEIGHT = 55; // Customer info (typically 3-4 lines)
const TABLE_HEADER_HEIGHT = 28; // Table header row + border + padding
const TOTALS_HEIGHT = 60; // Totals section (compact rows)
const NOTES_HEIGHT_BASE = 45; // Base notes section height (label + content)
const BANK_DETAILS_HEIGHT = 40; // Bank details section height (compact)
const PAGE_NUMBER_SPACE = 30; // Space for page number
const PAGE_BOTTOM_BUFFER = 45; // Buffer at page bottom to prevent intrusion into footer safe area

// Line item heights based on description length
const LINE_ITEM_HEIGHT_NONE = 28; // No description
const LINE_ITEM_HEIGHT_SHORT = 38; // Short description (< 50 chars)
const LINE_ITEM_HEIGHT_MEDIUM = 48; // Medium description (50-100 chars)
const LINE_ITEM_HEIGHT_LONG = 60; // Long description (> 100 chars)

// First page has header content, subsequent pages have more space
const FIRST_PAGE_HEADER_CONTENT =
  HEADER_HEIGHT +
  META_SECTION_HEIGHT +
  CUSTOMER_SECTION_HEIGHT +
  TABLE_HEADER_HEIGHT;
const CONTINUATION_PAGE_HEADER = TABLE_HEADER_HEIGHT + 15; // Just table header + small margin

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Use the shared formatCurrencyValue utility
const formatCurrency = formatCurrencyValue;

// Calculate height for a line item based on description length
const getItemHeight = (item: InvoiceItem): number => {
  if (!item.description) {
    return LINE_ITEM_HEIGHT_NONE;
  }
  const descLength = item.description.length;
  if (descLength < 50) {
    return LINE_ITEM_HEIGHT_SHORT;
  }
  if (descLength < 100) {
    return LINE_ITEM_HEIGHT_MEDIUM;
  }
  return LINE_ITEM_HEIGHT_LONG;
};

// Generate EPC QR Code data for SEPA bank transfers
// Format: https://www.europeanpaymentscouncil.eu/document-library/guidance-documents/quick-response-code-guidelines-enable-data-capture-initiation
const generateEpcQrCode = (
  bankAccount: BankAccountOption,
  amount: number,
  reference: string,
  recipientName?: string
): string => {
  // EPC QR Code format (version 002)
  const lines = [
    'BCD', // Service Tag
    '002', // Version
    '1', // Character set (1 = UTF-8)
    'SCT', // Identification code (SEPA Credit Transfer)
    bankAccount.bic || '', // BIC (optional for German IBANs)
    recipientName || bankAccount.account_holder, // Beneficiary name (max 70 chars)
    bankAccount.iban.replace(/\s/g, ''), // IBAN (no spaces)
    `EUR${amount.toFixed(2)}`, // Amount with currency
    '', // Purpose code (optional)
    reference.substring(0, 35), // Reference (max 35 chars)
    '', // Remittance text (optional, use either reference or this)
    '', // Beneficiary to originator info (optional)
  ];
  return lines.join('\n');
};

// ============================================================================
// CSS STYLES
// ============================================================================

const invoiceStyles = `
  .invoice-preview-document,
  .invoice-preview-document * {
    color-scheme: light !important;
  }
  .invoice-preview-document {
    --invoice-bg: #ffffff;
    --invoice-bg-subtle: #f9fafb;
    --invoice-border: #e5e7eb;
    --invoice-border-strong: #d1d5db;
    --invoice-text: #111827;
    --invoice-text-secondary: #4b5563;
    --invoice-text-muted: #6b7280;
    --invoice-text-faint: #9ca3af;
  }

  /* A4 Page styling */
  .a4-page {
    width: ${A4_BASE_WIDTH}px;
    min-height: ${A4_PREVIEW_HEIGHT}px;
    height: ${A4_PREVIEW_HEIGHT}px;
    max-height: ${A4_PREVIEW_HEIGHT}px;
    background: #ffffff;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    padding: ${A4_PADDING}px;
    margin-bottom: 16px;
    position: relative;
    page-break-after: always;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .a4-page:last-child {
    margin-bottom: 0;
  }

  /* Page number indicator */
  .page-number {
    position: absolute;
    bottom: 12px;
    right: 16px;
    font-size: 9px;
    color: #9ca3af;
  }

  /* Content sections with proper spacing */
  .invoice-section {
    margin-bottom: 12px;
  }

  .invoice-section:last-child {
    margin-bottom: 0;
  }

  /* Page content wrapper */
  .page-content {
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  /* Footer pushed to bottom */
  .page-footer {
    margin-top: auto;
  }
`;

// ============================================================================
// PAGE CONTENT TYPES
// ============================================================================

interface PageContent {
  pageNumber: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  items: InvoiceItem[];
  showHeader: boolean;
  showTotals: boolean;
  showNotes: boolean;
  showFooter: boolean;
}

// ============================================================================
// PREVIEW COMPONENT
// ============================================================================

export default function InvoiceLivePreview({
  senderPreset,
  senderMode,
  fromName,
  fromPhone,
  fromAddress,
  logoUrl,
  customer,
  invoiceNumber,
  createDate,
  dueDate,
  status,
  items,
  shipping = 0,
  discount = 0,
  taxes = 19,
  notes,
  paymentTerms,
  bankAccount,
  onClose,
  showHeader = true,
  className,
}: InvoiceLivePreviewProps) {
  const t = useTranslations('standalone-invoice');
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Calculate scale based on container width - target 90% with max-width
  const updateScale = useCallback(() => {
    if (containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth;
      // Account for padding (16px on each side = 32px total)
      const availableWidth = containerWidth - 32;
      // Target 90% of available width, capped at max width
      const targetWidth = Math.min(availableWidth * 0.9, A4_MAX_WIDTH);
      // Calculate scale to achieve target width
      const newScale = targetWidth / A4_BASE_WIDTH;
      setScale(newScale);
    }
  }, []);

  // Set up ResizeObserver to track container size changes with throttling
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Initial scale calculation
    updateScale();

    // Throttle the resize callback to prevent performance issues
    const throttledUpdateScale = throttle(updateScale, 100, {
      leading: true,
      trailing: true,
    });

    // Observe resize with throttled callback
    const resizeObserver = new ResizeObserver(() => {
      throttledUpdateScale();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      throttledUpdateScale.cancel();
    };
  }, [updateScale]);

  // Get sender info
  const senderName =
    senderMode === 'preset' ? senderPreset?.sender_name : fromName;
  const senderPhone = senderMode === 'preset' ? senderPreset?.phone : fromPhone;
  const senderAddress =
    senderMode === 'preset' ? senderPreset?.address : fromAddress;

  // Serialize items for dependency comparison (detects deep changes)
  const itemsKey = JSON.stringify(
    items.map((item) => ({
      price: item.price,
      quantity: item.quantity,
      item: item.item,
      description: item.description,
    }))
  );

  // Calculate totals
  const calculations = useMemo(() => {
    let subtotal = 0;
    items.forEach((item) => {
      subtotal += (item.price || 0) * (item.quantity || 1);
    });

    const shippingAmount = shipping || 0;
    const discountAmount = discount || 0;
    const taxRate = taxes || 19;
    const taxAmount =
      ((subtotal + shippingAmount - discountAmount) * taxRate) / 100;
    const total = subtotal + shippingAmount - discountAmount + taxAmount;

    return {
      subtotal,
      shippingAmount,
      discountAmount,
      taxRate,
      taxAmount,
      total,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, shipping, discount, taxes]);

  // Calculate footer content height dynamically based on actual content
  // This must not exceed the available space on a continuation page
  const footerContentHeight = useMemo(() => {
    let height = TOTALS_HEIGHT; // Start with totals only
    // Bank details section - only if not paid or void
    if (bankAccount && status !== 'PAID' && status !== 'VOID') {
      height += BANK_DETAILS_HEIGHT;
    }
    if (notes && notes.trim()) {
      // Estimate notes height: ~45 chars per line (accounting for padding)
      const notesLines = Math.ceil(notes.length / 45);
      height += NOTES_HEIGHT_BASE + Math.max(0, (notesLines - 1) * 14);
    }
    // Footer "Vielen Dank" section
    height += 35;
    if (paymentTerms && paymentTerms.trim()) {
      // Payment terms: ~45 chars per line
      const paymentTermsLines = Math.ceil(paymentTerms.length / 45);
      height += 18 + Math.max(0, (paymentTermsLines - 1) * 12);
    }
    // Safety margin to prevent intrusion into footer safe area
    height += 25;

    // Maximum available space on a continuation page for footer content
    const maxFooterSpace =
      PAGE_CONTENT_HEIGHT -
      CONTINUATION_PAGE_HEADER -
      PAGE_NUMBER_SPACE -
      PAGE_BOTTOM_BUFFER;
    // Cap footer height to prevent overflow - if content is too large, it will be clipped
    // but at least the page number area remains protected
    return Math.min(height, maxFooterSpace);
  }, [notes, paymentTerms, bankAccount, status]);

  // Paginate items intelligently
  const pages = useMemo((): PageContent[] => {
    if (items.length === 0) {
      // Single page with no items
      return [
        {
          pageNumber: 1,
          isFirstPage: true,
          isLastPage: true,
          items: [],
          showHeader: true,
          showTotals: true,
          showNotes: true,
          showFooter: true,
        },
      ];
    }

    const result: PageContent[] = [];
    let currentPageItems: InvoiceItem[] = [];
    let currentPageHeight = 0;
    let pageNumber = 1;
    let itemIndex = 0;

    // First page available height (minus header content, page number space, and bottom buffer)
    const firstPageAvailable =
      PAGE_CONTENT_HEIGHT -
      FIRST_PAGE_HEADER_CONTENT -
      PAGE_NUMBER_SPACE -
      PAGE_BOTTOM_BUFFER;
    // Continuation pages have more space
    const continuationPageAvailable =
      PAGE_CONTENT_HEIGHT -
      CONTINUATION_PAGE_HEADER -
      PAGE_NUMBER_SPACE -
      PAGE_BOTTOM_BUFFER;

    // Helper: Calculate total height of remaining items from a given index
    const getRemainingItemsHeight = (fromIndex: number): number => {
      let height = 0;
      for (let i = fromIndex; i < items.length; i++) {
        height += getItemHeight(items[i]);
      }
      return height;
    };

    while (itemIndex < items.length) {
      const item = items[itemIndex];
      const itemHeight = getItemHeight(item);
      const isFirstPage = pageNumber === 1;
      const availableHeight = isFirstPage
        ? firstPageAvailable
        : continuationPageAvailable;

      // Calculate if all remaining items (including current) + footer can fit on this page
      const remainingItemsHeight = getRemainingItemsHeight(itemIndex);
      const canFitAllRemainingWithFooter =
        currentPageHeight + remainingItemsHeight + footerContentHeight <=
        availableHeight;

      // Only reserve footer space if we can actually fit all remaining items on this page
      const reservedHeight = canFitAllRemainingWithFooter
        ? footerContentHeight
        : 0;
      const effectiveAvailable = availableHeight - reservedHeight;

      if (currentPageHeight + itemHeight <= effectiveAvailable) {
        // Item fits on current page
        currentPageItems.push(item);
        currentPageHeight += itemHeight;
        itemIndex++;
      } else {
        // Item doesn't fit, start new page
        if (currentPageItems.length > 0) {
          result.push({
            pageNumber,
            isFirstPage: pageNumber === 1,
            isLastPage: false, // Will update later
            items: [...currentPageItems],
            showHeader: pageNumber === 1,
            showTotals: false,
            showNotes: false,
            showFooter: false,
          });
          pageNumber++;
          currentPageItems = [];
          currentPageHeight = 0;
        } else {
          // Single item is too big, force it onto a page
          currentPageItems.push(item);
          itemIndex++;
        }
      }
    }

    // Add the last page with remaining items
    // Check if footer content fits on the same page as remaining items
    const isFirstPageForLastItems = pageNumber === 1;
    const lastPageAvailable = isFirstPageForLastItems
      ? firstPageAvailable
      : continuationPageAvailable;
    const canFitFooterOnLastPage =
      currentPageHeight + footerContentHeight <= lastPageAvailable;

    if (currentPageItems.length > 0 || result.length === 0) {
      if (canFitFooterOnLastPage) {
        // All items and footer fit on the same page
        result.push({
          pageNumber,
          isFirstPage: pageNumber === 1,
          isLastPage: true,
          items: [...currentPageItems],
          showHeader: pageNumber === 1,
          showTotals: true,
          showNotes: true,
          showFooter: true,
        });
      } else {
        // Items fit but footer doesn't - need separate page for footer
        result.push({
          pageNumber,
          isFirstPage: pageNumber === 1,
          isLastPage: false,
          items: [...currentPageItems],
          showHeader: pageNumber === 1,
          showTotals: false,
          showNotes: false,
          showFooter: false,
        });
        // Add a new page just for footer content
        result.push({
          pageNumber: pageNumber + 1,
          isFirstPage: false,
          isLastPage: true,
          items: [],
          showHeader: false,
          showTotals: true,
          showNotes: true,
          showFooter: true,
        });
      }
    } else {
      // Update the last page to show footer content
      result[result.length - 1].isLastPage = true;
      result[result.length - 1].showTotals = true;
      result[result.length - 1].showNotes = true;
      result[result.length - 1].showFooter = true;
    }

    return result;
  }, [items, footerContentHeight]);

  const totalPages = pages.length;

  // Calculate total height for all pages
  const totalHeight = useMemo(() => {
    return totalPages * A4_PREVIEW_HEIGHT + (totalPages - 1) * 16; // 16px gap between pages
  }, [totalPages]);

  // Render a single page
  const renderPage = (page: PageContent) => (
    <div key={page.pageNumber} className="invoice-preview-document a4-page">
      <div className="page-content">
        {/* Header Section - only on first page */}
        {page.showHeader && (
          <>
            <div
              className="invoice-section flex items-start justify-between border-b pb-2"
              style={{ borderColor: '#e5e7eb' }}
            >
              <div>
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={senderName || 'Company Logo'}
                    style={{
                      display: 'block',
                      height: '48px',
                      width: 'auto',
                      maxWidth: '160px',
                      objectFit: 'contain',
                    }}
                  />
                ) : senderName ? (
                  <p
                    className="font-semibold"
                    style={{ fontSize: '16px', color: '#111827' }}
                  >
                    {senderName}
                  </p>
                ) : (
                  <p
                    className="italic"
                    style={{ fontSize: '14px', color: '#9ca3af' }}
                  >
                    {t('preview.noSender')}
                  </p>
                )}
              </div>
              <div className="text-right">
                <h1
                  className="font-bold"
                  style={{ fontSize: '22px', color: '#2563eb' }}
                >
                  RECHNUNG
                </h1>
              </div>
            </div>

            {/* Meta Section */}
            <div className="invoice-section mt-1 grid grid-cols-2 gap-2">
              {/* Sender Address */}
              <div
                style={{
                  fontSize: '11px',
                  color: '#4b5563',
                  lineHeight: '1.3',
                }}
              >
                {senderName && (
                  <p className="font-medium" style={{ color: '#111827' }}>
                    {senderName}
                  </p>
                )}
                {senderPhone && <p>Tel: {senderPhone}</p>}
                {senderAddress && (
                  <p className="whitespace-pre-line">{senderAddress}</p>
                )}
              </div>

              {/* Invoice Details */}
              <div
                className="text-right"
                style={{ fontSize: '11px', color: '#4b5563' }}
              >
                <p className="font-medium" style={{ color: '#111827' }}>
                  Rechnungsdetails
                </p>
                <table className="ml-auto" style={{ lineHeight: '1.3' }}>
                  <tbody>
                    <tr>
                      <td className="pr-2">Nr:</td>
                      <td className="font-medium" style={{ color: '#111827' }}>
                        {invoiceNumber || 'RE-XXXX'}
                      </td>
                    </tr>
                    <tr>
                      <td className="pr-2">Datum:</td>
                      <td className="font-medium" style={{ color: '#111827' }}>
                        {format(createDate, 'dd.MM.yyyy', { locale: de })}
                      </td>
                    </tr>
                    <tr>
                      <td className="pr-2">Fällig:</td>
                      <td className="font-medium" style={{ color: '#111827' }}>
                        {format(dueDate, 'dd.MM.yyyy', { locale: de })}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Customer Block with QR Code */}
            <div
              className="invoice-section mt-1 flex items-start justify-between"
              style={{ fontSize: '11px', color: '#4b5563', lineHeight: '1.3' }}
            >
              {/* Customer Info */}
              <div>
                {customer ? (
                  <>
                    <p className="font-medium" style={{ color: '#111827' }}>
                      {customer.name}
                    </p>
                    {customer.address && <p>{customer.address}</p>}
                    {(customer.postcode || customer.city) && (
                      <p>
                        {[customer.postcode, customer.city]
                          .filter(Boolean)
                          .join(' ')}
                      </p>
                    )}
                    {customer.email && <p>{customer.email}</p>}
                  </>
                ) : (
                  <p className="italic" style={{ color: '#9ca3af' }}>
                    {t('preview.noCustomer')}
                  </p>
                )}
              </div>

              {/* EPC QR Code for bank transfer - only when not paid or void */}
              {bankAccount &&
                status !== 'PAID' &&
                status !== 'VOID' &&
                calculations.total > 0 && (
                  <div className="text-center" style={{ marginLeft: '6px' }}>
                    <QRCodeSVG
                      value={generateEpcQrCode(
                        bankAccount,
                        calculations.total,
                        invoiceNumber || 'RE-XXXX',
                        senderName
                      )}
                      size={50}
                      level="M"
                      style={{ display: 'block' }}
                    />
                    <p
                      style={{
                        fontSize: '6px',
                        color: '#6b7280',
                        marginTop: '1px',
                      }}
                    >
                      QR-Code
                    </p>
                  </div>
                )}

              {/* PAID stamp - shown instead of QR code when invoice is paid */}
              {status === 'PAID' && (
                <div
                  style={{
                    marginLeft: '6px',
                    marginTop: '15px',
                    transform: 'rotate(-12deg)',
                  }}
                >
                  <div
                    style={{
                      padding: '4px 10px',
                      border: '2px solid #16a34a',
                      borderRadius: '4px',
                      backgroundColor: 'transparent',
                    }}
                  >
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: '800',
                        color: '#16a34a',
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                        fontFamily: 'monospace',
                      }}
                    >
                      BEZAHLT
                    </p>
                  </div>
                </div>
              )}

              {/* VOID stamp - shown instead of QR code when invoice is void */}
              {status === 'VOID' && (
                <div
                  style={{
                    marginLeft: '6px',
                    marginTop: '15px',
                    transform: 'rotate(-12deg)',
                  }}
                >
                  <div
                    style={{
                      padding: '4px 10px',
                      border: '2px solid #dc2626',
                      borderRadius: '4px',
                      backgroundColor: 'transparent',
                    }}
                  >
                    <p
                      style={{
                        fontSize: '14px',
                        fontWeight: '800',
                        color: '#dc2626',
                        letterSpacing: '2px',
                        textTransform: 'uppercase',
                        fontFamily: 'monospace',
                      }}
                    >
                      STORNIERT
                    </p>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Continuation header for subsequent pages */}
        {!page.showHeader && (
          <div
            className="invoice-section mb-2 flex items-center justify-between border-b pb-2"
            style={{
              borderColor: '#e5e7eb',
              fontSize: '10px',
              color: '#6b7280',
            }}
          >
            <span>Rechnung {invoiceNumber || 'RE-XXXX'} — Fortsetzung</span>
            <span>{senderName}</span>
          </div>
        )}

        {/* Line Items Table */}
        <div
          className={cn('invoice-section', page.showHeader ? 'mt-2' : 'mt-1')}
        >
          <table className="w-full" style={{ fontSize: '11px' }}>
            <thead>
              <tr
                style={{
                  borderBottom: '2px solid #d1d5db',
                  backgroundColor: '#f9fafb',
                }}
              >
                <th
                  className="px-2 py-2 text-left font-semibold"
                  style={{ color: '#374151' }}
                >
                  Beschreibung
                </th>
                <th
                  className="px-2 py-2 text-center font-semibold"
                  style={{ color: '#374151', width: '50px' }}
                >
                  Menge
                </th>
                <th
                  className="px-2 py-2 text-right font-semibold"
                  style={{ color: '#374151', width: '70px' }}
                >
                  Preis
                </th>
                <th
                  className="px-2 py-2 text-right font-semibold"
                  style={{ color: '#374151', width: '75px' }}
                >
                  Gesamt
                </th>
              </tr>
            </thead>
            <tbody>
              {page.items.length > 0 ? (
                page.items.map((item, index) => {
                  const lineTotal = (item.price || 0) * (item.quantity || 1);
                  return (
                    <tr
                      key={index}
                      style={{ borderBottom: '1px solid #e5e7eb' }}
                    >
                      <td className="px-2 py-1.5" style={{ color: '#374151' }}>
                        <span
                          className="font-medium"
                          style={{ color: '#111827', lineHeight: '1.2' }}
                        >
                          {item.item || t('preview.noItemName')}
                        </span>
                        {item.description && (
                          <span
                            className="mt-0.5 block"
                            style={{
                              fontSize: '10px',
                              color: '#6b7280',
                              lineHeight: '1.3',
                            }}
                          >
                            {item.description}
                          </span>
                        )}
                      </td>
                      <td
                        className="px-1 py-1.5 text-center"
                        style={{ color: '#374151' }}
                      >
                        {item.quantity || 1}
                      </td>
                      <td
                        className="px-1 py-1.5 text-right"
                        style={{ color: '#374151' }}
                      >
                        {formatCurrency(item.price || 0)} €
                      </td>
                      <td
                        className="px-1 py-1.5 text-right font-medium"
                        style={{ color: '#111827' }}
                      >
                        {formatCurrency(lineTotal)} €
                      </td>
                    </tr>
                  );
                })
              ) : page.isFirstPage ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-2 py-6 text-center italic"
                    style={{ color: '#9ca3af' }}
                  >
                    {t('preview.noItems')}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        {/* Totals Section - only on last page */}
        {page.showTotals && (
          <div className="invoice-section flex justify-end">
            <table style={{ fontSize: '11px', minWidth: '180px' }}>
              <tbody>
                <tr>
                  <td className="px-2 py-0.5" style={{ color: '#4b5563' }}>
                    Zwischensumme
                  </td>
                  <td
                    className="px-2 py-0.5 text-right font-medium"
                    style={{ color: '#111827' }}
                  >
                    {formatCurrency(calculations.subtotal)} €
                  </td>
                </tr>
                {calculations.shippingAmount > 0 && (
                  <tr>
                    <td className="px-2 py-0.5" style={{ color: '#4b5563' }}>
                      Versand
                    </td>
                    <td
                      className="px-2 py-0.5 text-right font-medium"
                      style={{ color: '#111827' }}
                    >
                      {formatCurrency(calculations.shippingAmount)} €
                    </td>
                  </tr>
                )}
                {calculations.discountAmount > 0 && (
                  <tr>
                    <td className="px-2 py-0.5" style={{ color: '#4b5563' }}>
                      Rabatt
                    </td>
                    <td
                      className="px-2 py-0.5 text-right font-medium"
                      style={{ color: '#ef4444' }}
                    >
                      -{formatCurrency(calculations.discountAmount)} €
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="px-2 py-0.5" style={{ color: '#4b5563' }}>
                    MwSt. ({calculations.taxRate}%)
                  </td>
                  <td
                    className="px-2 py-0.5 text-right font-medium"
                    style={{ color: '#111827' }}
                  >
                    {formatCurrency(calculations.taxAmount)} €
                  </td>
                </tr>
                <tr
                  style={{
                    borderTop: '2px solid #d1d5db',
                  }}
                >
                  <td
                    className="px-2 py-1 font-semibold"
                    style={{ color: '#111827' }}
                  >
                    Gesamtbetrag
                  </td>
                  <td
                    className="px-2 py-1 text-right font-bold"
                    style={{ fontSize: '14px', color: '#111827' }}
                  >
                    {formatCurrency(calculations.total)} €
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Bank Details Section - only on last page and only if not paid or void */}
        {page.showTotals &&
          bankAccount &&
          status !== 'PAID' &&
          status !== 'VOID' && (
            <div
              className="invoice-section mt-2 rounded border px-2 py-1.5"
              style={{
                backgroundColor: '#f9fafb',
                borderColor: '#e5e7eb',
                fontSize: '9px',
                lineHeight: '1.3',
              }}
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <div className="flex items-center gap-1">
                  <span className="font-semibold" style={{ color: '#374151' }}>
                    Bankverbindung:
                  </span>
                  <span style={{ color: '#4b5563' }}>
                    {bankAccount.account_holder}
                  </span>
                  {bankAccount.bank_name && (
                    <span style={{ color: '#6b7280' }}>
                      ({bankAccount.bank_name})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <span style={{ color: '#6b7280' }}>IBAN:</span>
                  <span className="font-medium" style={{ color: '#374151' }}>
                    {bankAccount.iban}
                  </span>
                </div>
                {bankAccount.bic && (
                  <div className="flex items-center gap-1">
                    <span style={{ color: '#6b7280' }}>BIC:</span>
                    <span style={{ color: '#374151' }}>{bankAccount.bic}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <span style={{ color: '#6b7280' }}>Verwendungszweck:</span>
                  <span className="font-medium" style={{ color: '#374151' }}>
                    {invoiceNumber || 'RE-XXXX'}
                  </span>
                </div>
              </div>
            </div>
          )}

        {/* Notes Section - only on last page */}
        {page.showNotes && notes && (
          <div
            className="invoice-section mt-2 rounded p-2"
            style={{
              backgroundColor: '#f9fafb',
              fontSize: '10px',
              lineHeight: '1.3',
            }}
          >
            <p
              className="font-semibold"
              style={{ color: '#374151', marginBottom: '3px' }}
            >
              Hinweise
            </p>
            <p
              className="whitespace-pre-line"
              style={{ color: '#4b5563', lineHeight: '1.3' }}
            >
              {notes}
            </p>
          </div>
        )}

        {/* Footer Section - only on last page */}
        {page.showFooter && (
          <div
            className="page-footer invoice-section border-t pt-4 text-center"
            style={{
              borderColor: '#e5e7eb',
              fontSize: '10px',
              marginTop: 'auto',
            }}
          >
            <p className="font-medium" style={{ color: '#374151' }}>
              Vielen Dank für Ihr Vertrauen!
            </p>
            {paymentTerms && (
              <p
                style={{
                  color: '#6b7280',
                  marginTop: '3px',
                  fontSize: '8px',
                  lineHeight: '1.3',
                }}
              >
                Zahlungsbedingungen: {paymentTerms}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Page Number */}
      <div className="page-number">
        Seite {page.pageNumber}
        {totalPages > 1 ? ` von ${totalPages}` : ''}
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-100 shadow-lg dark:bg-gray-30',
        className
      )}
    >
      {/* Inject styles */}
      <style>{invoiceStyles}</style>

      {/* Header */}
      {showHeader && (
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 bg-gray-0 px-4 py-3">
          <div className="flex items-center gap-2">
            <Text className="text-sm font-semibold text-gray-900">
              {t('preview.title')}
            </Text>
            <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
              A4
            </span>
            {totalPages > 1 && (
              <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-600">
                {totalPages} {totalPages === 1 ? 'Seite' : 'Seiten'}
              </span>
            )}
          </div>
          <ActionIcon
            size="sm"
            variant="text"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900"
          >
            <PiX className="h-5 w-5" />
          </ActionIcon>
        </div>
      )}

      {/* Invoice Preview Content - Scrollable with A4 pages */}
      <div ref={containerRef} className="min-h-0 flex-1 overflow-y-auto p-4">
        <div
          className="flex flex-col items-center"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            // Adjust height to account for scaling
            height: `${totalHeight * scale + 32}px`,
          }}
        >
          {pages.map(renderPage)}
        </div>
      </div>
    </div>
  );
}
