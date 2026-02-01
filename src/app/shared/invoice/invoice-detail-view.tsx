'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StandaloneInvoiceWithRelations } from '@/data/api/helper/standalone/invoice-data';
import { Customer } from '@/data/api/helper/standalone/customer-data';
import {
  senderPresetApiHelper,
  SenderOption,
} from '@/data/api/helper/standalone/sender-preset-data';
import { useBankAccountOptions } from '@/hooks/api/use-bank-account-presets';
import { QUERY_KEYS } from '@/config/query-config';
import InvoiceLivePreview from './invoice-live-preview';
import cn from '@/utils/class-names';

interface InvoiceDetailViewProps {
  invoice: StandaloneInvoiceWithRelations;
  businessId: string;
  className?: string;
}

export default function InvoiceDetailView({
  invoice,
  businessId,
  className,
}: InvoiceDetailViewProps) {
  // Fetch sender options to get the logo URL
  const { data: senderOptionsData } = useQuery({
    queryKey: [QUERY_KEYS.STANDALONE_SENDER_OPTIONS, businessId],
    queryFn: async () => {
      const response = await senderPresetApiHelper.getOptions({
        business_id: businessId,
      });
      return response.data.data;
    },
    enabled: !!businessId,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Find the sender preset to get the logo URL
  const senderPreset: SenderOption | null = useMemo(() => {
    if (!senderOptionsData || !invoice.sender_preset_id) return null;
    return (
      senderOptionsData.find((opt) => opt.id === invoice.sender_preset_id) ||
      null
    );
  }, [senderOptionsData, invoice.sender_preset_id]);

  // Get logo URL from sender preset or default company option
  const logoUrl = useMemo(() => {
    if (senderPreset?.logo_url) return senderPreset.logo_url;
    // Fall back to company logo if available
    const companyOption = senderOptionsData?.find(
      (opt) => opt.type === 'company'
    );
    return companyOption?.logo_url || undefined;
  }, [senderPreset, senderOptionsData]);

  // Fetch bank account options to display QR code
  const { data: bankAccountOptions = [] } = useBankAccountOptions(businessId);

  // Find the bank account used for this invoice
  const bankAccount = useMemo(() => {
    const invoiceAny = invoice as any;
    if (!invoiceAny.bank_account_preset_id || bankAccountOptions.length === 0)
      return null;
    return (
      bankAccountOptions.find(
        (opt) => opt.id === invoiceAny.bank_account_preset_id
      ) || null
    );
  }, [(invoice as any).bank_account_preset_id, bankAccountOptions]);

  // Transform invoice line items to the format expected by InvoiceLivePreview
  const items = useMemo(() => {
    return (invoice.line_items || []).map((item) => ({
      productId: item.product_id || undefined,
      item: item.product?.name || item.description,
      description: item.product?.name ? item.description : undefined,
      quantity: item.quantity,
      price: item.unit_price,
      taxRate: item.tax_rate,
      discountPercent: item.discount_percent,
    }));
  }, [invoice.line_items]);

  // Get the primary tax rate from line items (use first item's rate, or default to 19%)
  // Note: Database stores tax_rate as decimal (0.19), but preview expects percentage (19)
  // Some old data may have been double-divided (0.0019), so we normalize to percentage
  const primaryTaxRate = useMemo(() => {
    const lineItems = invoice.line_items || [];
    if (
      lineItems.length > 0 &&
      lineItems[0].tax_rate !== null &&
      lineItems[0].tax_rate !== undefined
    ) {
      let rate = lineItems[0].tax_rate;
      // Convert from decimal to percentage - handle both 0.19 and 0.0019 cases
      // Keep multiplying by 100 until we get a reasonable percentage (>= 1)
      while (rate > 0 && rate < 1) {
        rate = rate * 100;
      }
      // Sanity check: if rate is now reasonable (1-100), use it, otherwise default to 19
      if (rate >= 1 && rate <= 100) {
        return rate;
      }
    }
    return 19; // Default German VAT rate
  }, [invoice.line_items]);

  // Transform customer to the format expected by InvoiceLivePreview
  const customer: Customer | null = useMemo(() => {
    if (!invoice.customer) return null;
    return {
      id: invoice.customer.id,
      business_id: invoice.business_id,
      name: invoice.customer.name,
      email: invoice.customer.email || undefined,
      address: undefined,
      city: undefined,
      postcode: undefined,
      country: undefined,
    } as unknown as Customer;
  }, [invoice.customer, invoice.business_id]);

  return (
    <div className={cn('w-full', className)}>
      <InvoiceLivePreview
        // Sender info - use custom mode with invoice's stored sender data
        senderPreset={null}
        senderMode="custom"
        fromName={invoice.sender_name || invoice.business?.name || undefined}
        fromPhone={invoice.sender_phone || undefined}
        fromAddress={invoice.sender_address || undefined}
        // Logo from sender preset or company settings
        logoUrl={logoUrl}
        // Customer
        customer={customer}
        // Invoice details
        invoiceNumber={invoice.invoice_number_formatted}
        createDate={new Date(invoice.issue_date)}
        dueDate={new Date(invoice.due_date)}
        status={invoice.status}
        // Line items
        items={items}
        // Totals - pass 0 for shipping since it's calculated in line items
        shipping={0}
        discount={invoice.discount_amount || 0}
        taxes={primaryTaxRate}
        // Notes
        notes={invoice.notes || undefined}
        paymentTerms={invoice.payment_terms || undefined}
        // Bank account for QR code
        bankAccount={bankAccount}
        // Hide the header bar for detail view
        showHeader={false}
      />
    </div>
  );
}
