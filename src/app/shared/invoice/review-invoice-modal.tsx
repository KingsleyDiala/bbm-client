'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import {
  PiCheckCircle,
  PiWarningCircle,
  PiEnvelope,
  PiFilePdf,
  PiUser,
  PiBuildings,
  PiCalendar,
  PiReceipt,
  PiArrowLeft,
  PiX,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Text } from '@/components/ui/text';
import { Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import SimpleBar from 'simplebar-react';
import { Customer } from '@/data/api/helper/standalone/customer-data';
import { SenderOption } from '@/data/api/helper/standalone/sender-preset-data';
import { InvoiceFormInput } from '@/utils/validators/create-invoice.schema';
import { useStackedModal } from '../modal-views/modal-stack';
import cn from '@/utils/class-names';
import CheckboxComponent from '@/components/ui/checkbox-component';

interface ReviewInvoiceModalProps {
  formData: InvoiceFormInput;
  customer: Customer | null;
  senderPreset: SenderOption | null;
  senderMode: 'preset' | 'custom';
  onConfirm: (options: SubmitOptions) => Promise<void>;
}

export interface SubmitOptions {
  sendEmail: boolean;
  downloadPdf: boolean;
}

interface ValidationWarning {
  type: 'error' | 'warning';
  message: string;
}

export default function ReviewInvoiceModal({
  formData,
  customer,
  senderPreset,
  senderMode,
  onConfirm,
}: ReviewInvoiceModalProps) {
  const { closeModal } = useStackedModal();
  const t = useTranslations('standalone-invoice');
  const locale =
    typeof window !== 'undefined' && document.documentElement.lang === 'de'
      ? de
      : enUS;

  // Pre-submission options
  const [sendEmail, setSendEmail] = useState(false);
  const [downloadPdf, setDownloadPdf] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate totals
  const totals = useMemo(() => {
    const items = formData.items || [];
    const subtotal = items.reduce((sum, item) => {
      const itemTotal = (item.quantity || 0) * (item.price || 0);
      const discount = itemTotal * ((item.discountPercent || 0) / 100);
      return sum + (itemTotal - discount);
    }, 0);

    const taxAmount = subtotal * ((formData.taxes || 0) / 100);
    const shippingAmount = formData.shipping || 0;
    const discountAmount = formData.discount || 0;
    const total = subtotal + taxAmount + shippingAmount - discountAmount;

    return { subtotal, taxAmount, shippingAmount, discountAmount, total };
  }, [formData]);

  // Validation warnings
  const warnings = useMemo(() => {
    const warnings: ValidationWarning[] = [];

    if (!customer) {
      warnings.push({
        type: 'error',
        message: t('review.warnings.noCustomer'),
      });
    }

    if (!formData.items || formData.items.length === 0) {
      warnings.push({ type: 'error', message: t('review.warnings.noItems') });
    }

    if (totals.total <= 0) {
      warnings.push({
        type: 'warning',
        message: t('review.warnings.zeroTotal'),
      });
    }

    if (formData.dueDate && formData.dueDate < new Date()) {
      warnings.push({
        type: 'warning',
        message: t('review.warnings.pastDueDate'),
      });
    }

    if (senderMode === 'custom' && !formData.fromName) {
      warnings.push({ type: 'error', message: t('review.warnings.noSender') });
    }

    return warnings;
  }, [customer, formData, totals, senderMode, t]);

  const hasErrors = warnings.some((w) => w.type === 'error');

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm({ sendEmail, downloadPdf });
      closeModal();
    } catch {
      // Error is handled by the parent, just reset loading state
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return '-';
    return format(date, 'dd.MM.yyyy', { locale });
  };

  const getStatusBadge = (status: string) => {
    const statusColors: Record<
      string,
      'success' | 'warning' | 'danger' | 'secondary'
    > = {
      PAID: 'success',
      SENT: 'warning',
      DRAFT: 'secondary',
      OVERDUE: 'danger',
      VOID: 'secondary',
    };
    return statusColors[status] || 'secondary';
  };

  return (
    <div className="flex max-h-[90vh] w-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <PiReceipt className="h-6 w-6 text-primary" />
          </div>
          <div>
            <Title as="h4" className="text-lg font-semibold text-gray-900">
              {t('review.title')}
            </Title>
            <Text className="mt-1 text-sm text-gray-600">
              {t('review.description')}
            </Text>
          </div>
        </div>
        <ActionIcon
          size="sm"
          variant="text"
          onClick={closeModal}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Scrollable Content */}
      <SimpleBar className="max-h-[calc(90vh-180px)] flex-1">
        <div className="space-y-6 py-6">
          {/* Validation Warnings */}
          {warnings.length > 0 && (
            <div className="space-y-2">
              {warnings.map((warning, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-center gap-3 rounded-lg p-3',
                    warning.type === 'error'
                      ? 'border border-red-200 bg-red-50'
                      : 'border border-amber-200 bg-amber-50'
                  )}
                >
                  <PiWarningCircle
                    className={cn(
                      'h-5 w-5 flex-shrink-0',
                      warning.type === 'error'
                        ? 'text-red-600'
                        : 'text-amber-600'
                    )}
                  />
                  <Text
                    className={cn(
                      'text-sm',
                      warning.type === 'error'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    )}
                  >
                    {warning.message}
                  </Text>
                </div>
              ))}
            </div>
          )}

          {/* Sender & Customer */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Sender */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <Text className="mb-3 text-xs font-medium uppercase text-gray-500">
                {t('review.from')}
              </Text>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <PiBuildings className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  {senderMode === 'preset' && senderPreset ? (
                    <>
                      <Text className="font-medium text-gray-900">
                        {senderPreset.sender_name}
                      </Text>
                      {senderPreset.phone && (
                        <Text className="text-sm text-gray-500">
                          {senderPreset.phone}
                        </Text>
                      )}
                      <Text className="mt-1 whitespace-pre-line text-sm text-gray-500">
                        {senderPreset.address}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text className="font-medium text-gray-900">
                        {formData.fromName || t('review.notSpecified')}
                      </Text>
                      {formData.fromPhone && (
                        <Text className="text-sm text-gray-500">
                          {formData.fromPhone}
                        </Text>
                      )}
                      <Text className="mt-1 whitespace-pre-line text-sm text-gray-500">
                        {formData.fromAddress || t('review.notSpecified')}
                      </Text>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Customer */}
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <Text className="mb-3 text-xs font-medium uppercase text-gray-500">
                {t('review.to')}
              </Text>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                  <PiUser className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  {customer ? (
                    <>
                      <Text className="font-medium text-gray-900">
                        {customer.name}
                      </Text>
                      {customer.email && (
                        <Text className="text-sm text-gray-500">
                          {customer.email}
                        </Text>
                      )}
                      <Text className="mt-1 text-sm text-gray-500">
                        {customer.address}
                        {customer.city && `, ${customer.city}`}
                        {customer.postcode && ` ${customer.postcode}`}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-sm text-gray-500">
                      {t('review.noCustomerSelected')}
                    </Text>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Dates & Status */}
          <div className="grid grid-cols-3 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <PiCalendar className="h-5 w-5 text-gray-400" />
              <div>
                <Text className="text-xs font-medium uppercase text-gray-500">
                  {t('review.issueDate')}
                </Text>
                <Text className="font-medium text-gray-900">
                  {formatDate(formData.createDate)}
                </Text>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <PiCalendar className="h-5 w-5 text-gray-400" />
              <div>
                <Text className="text-xs font-medium uppercase text-gray-500">
                  {t('review.dueDate')}
                </Text>
                <Text className="font-medium text-gray-900">
                  {formatDate(formData.dueDate)}
                </Text>
              </div>
            </div>
            <div>
              <Text className="text-xs font-medium uppercase text-gray-500">
                {t('review.status')}
              </Text>
              <Badge color={getStatusBadge(formData.status)} className="mt-1">
                {t(`statuses.${formData.status}`)}
              </Badge>
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-lg border border-gray-200">
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
              <Text className="text-xs font-medium uppercase text-gray-500">
                {t('review.lineItems')} ({formData.items?.length || 0})
              </Text>
            </div>
            <div className="max-h-[200px] overflow-y-auto">
              {formData.items && formData.items.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-2 text-left">
                        {t('review.item')}
                      </th>
                      <th className="px-4 py-2 text-right">
                        {t('review.qty')}
                      </th>
                      <th className="px-4 py-2 text-right">
                        {t('review.price')}
                      </th>
                      <th className="px-4 py-2 text-right">
                        {t('review.total')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {formData.items.map((item, index) => {
                      const itemTotal =
                        (item.quantity || 0) * (item.price || 0);
                      const discount =
                        itemTotal * ((item.discountPercent || 0) / 100);
                      const lineTotal = itemTotal - discount;
                      return (
                        <tr key={index}>
                          <td className="px-4 py-3">
                            <Text className="font-medium text-gray-900">
                              {item.item || t('review.unnamedItem')}
                            </Text>
                            {item.description && (
                              <Text className="text-sm text-gray-500">
                                {item.description}
                              </Text>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-700">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-700">
                            {formatCurrency(item.price || 0)}
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">
                            {formatCurrency(lineTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="p-4 text-center text-gray-500">
                  {t('review.noItemsAdded')}
                </div>
              )}
            </div>
          </div>

          {/* Totals */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <Text className="text-gray-600">{t('subtotal')}</Text>
                <Text className="text-gray-900">
                  {formatCurrency(totals.subtotal)}
                </Text>
              </div>
              {totals.shippingAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <Text className="text-gray-600">{t('shipping')}</Text>
                  <Text className="text-gray-900">
                    {formatCurrency(totals.shippingAmount)}
                  </Text>
                </div>
              )}
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <Text className="text-gray-600">{t('discount')}</Text>
                  <Text className="text-red-600">
                    -{formatCurrency(totals.discountAmount)}
                  </Text>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <Text className="text-gray-600">
                  {t('tax')} ({formData.taxes || 0}%)
                </Text>
                <Text className="text-gray-900">
                  {formatCurrency(totals.taxAmount)}
                </Text>
              </div>
              <div className="border-t border-gray-200 pt-2">
                <div className="flex justify-between">
                  <Text className="text-lg font-semibold text-gray-900">
                    {t('total')}
                  </Text>
                  <Text className="text-lg font-semibold text-gray-900">
                    {formatCurrency(totals.total)}
                  </Text>
                </div>
              </div>
            </div>
          </div>

          {/* Notes Preview */}
          {formData.notes && (
            <div className="rounded-lg border border-gray-200 p-4">
              <Text className="mb-2 text-xs font-medium uppercase text-gray-500">
                {t('review.customerNotes')}
              </Text>
              <Text className="text-sm text-gray-700">{formData.notes}</Text>
            </div>
          )}

          {/* Pre-submission Options */}
          <div className="rounded-lg border border-gray-200 p-4">
            <Text className="mb-4 text-xs font-medium uppercase text-gray-500">
              {t('review.options')}
            </Text>
            <div className="space-y-3">
              {/* Send Email Option */}
              <div
                className={cn(
                  'flex cursor-pointer items-center gap-3',
                  !customer?.email && 'pointer-events-none opacity-50'
                )}
                onClick={() => setSendEmail(!sendEmail)}
              >
                <div onClick={(e) => e.stopPropagation()}>
                  <CheckboxComponent
                    checked={sendEmail}
                    onChange={() => setSendEmail(!sendEmail)}
                    label={t('review.sendEmailToCustomer')}
                    isDisabled={!customer?.email}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <PiEnvelope className="h-4 w-4 text-gray-500" />
                  <span>{t('review.sendEmailToCustomer')}</span>
                </div>
              </div>

              {/* Download PDF Option */}
              <div
                className="flex cursor-pointer items-center gap-3"
                onClick={() => setDownloadPdf(!downloadPdf)}
              >
                <div onClick={(e) => e.stopPropagation()}>
                  <CheckboxComponent
                    checked={downloadPdf}
                    onChange={() => setDownloadPdf(!downloadPdf)}
                    label={t('review.downloadPdfAfter')}
                  />
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <PiFilePdf className="h-4 w-4 text-gray-500" />
                  <span>{t('review.downloadPdfAfter')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SimpleBar>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
        <Button
          variant="outline"
          onClick={closeModal}
          disabled={isSubmitting}
          className="gap-2"
        >
          <PiArrowLeft className="h-4 w-4" />
          {t('review.editInvoice')}
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isSubmitting || hasErrors}
          isLoading={isSubmitting}
          color="primary"
          className="gap-2"
        >
          <PiCheckCircle className="h-4 w-4" />
          {t('createInvoice')}
        </Button>
      </div>
    </div>
  );
}
