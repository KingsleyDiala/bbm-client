'use client';

import { useState, useCallback } from 'react';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import { Button, Badge, Loader } from 'rizzui';
import {
  PiCheckCircle,
  PiUser,
  PiReceipt,
  PiMoney,
  PiCreditCard,
  PiBank,
  PiGlobe,
  PiPrinter,
  PiWarning,
  PiInfo,
} from 'react-icons/pi';
import {
  paymentWizardAtom,
  totalDueAtom,
  totalPaymentAtom,
  amountToCollectAtom,
  overpaymentAtom,
  effectiveCreditToApplyAtom,
  couponDiscountAtom,
} from '../store';
import {
  TPaymentMethod,
  paymentCollectionData,
} from '@/data/api/helper/fahrschule/payment-collection-data';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import {
  useAdvancePaymentPreview,
  usePaymentCollectionSettings,
} from '@/hooks/api/use-payment-collection';

const METHOD_ICONS: Record<TPaymentMethod, React.ReactNode> = {
  CASH: <PiMoney className="h-4 w-4" />,
  CARD: <PiCreditCard className="h-4 w-4" />,
  BANK_TRANSFER: <PiBank className="h-4 w-4" />,
  ONLINE: <PiGlobe className="h-4 w-4" />,
};

export default function ConfirmationStep() {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  const totalDue = useAtomValue(totalDueAtom);
  const totalPayment = useAtomValue(totalPaymentAtom);
  const amountToCollect = useAtomValue(amountToCollectAtom);
  const overpayment = useAtomValue(overpaymentAtom);
  const effectiveCredit = useAtomValue(effectiveCreditToApplyAtom);
  const couponDiscount = useAtomValue(couponDiscountAtom);
  const { closeModal } = useStackedModal();

  const [isPrintingReceipt, setIsPrintingReceipt] = useState(false);

  // Fetch payment collection settings
  const { data: settings } = usePaymentCollectionSettings();

  // Fetch advance payment preview (Smart Top-Up) when applicable
  const { data: advancePreview, isLoading: isLoadingPreview } =
    useAdvancePaymentPreview(
      state.payerType,
      state.payerId,
      state.isAdvancePayment &&
        state.advancePaymentAmount > 0 &&
        settings?.autoApplyCreditToInvoices
        ? state.advancePaymentAmount
        : null
    );

  // Determine if this is a Smart Top-Up (advance payment that will settle invoices)
  const isSmartTopUp =
    state.isAdvancePayment &&
    settings?.autoApplyCreditToInvoices &&
    advancePreview?.hasOpenInvoices;

  // Handle print receipt - opens PDF in new tab
  const handlePrintReceipt = async () => {
    if (!state.processResult?.paymentId) return;

    setIsPrintingReceipt(true);
    try {
      // Get the PDF as a blob
      const pdfBlob = await paymentCollectionData.getReceiptPdf(
        state.processResult.paymentId
      );

      // Create a blob URL and open in new tab
      const blobUrl = URL.createObjectURL(pdfBlob);
      window.open(blobUrl, '_blank');

      // Clean up the blob URL after a delay
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (error) {
      console.error('Error fetching receipt PDF:', error);
    } finally {
      setIsPrintingReceipt(false);
    }
  };

  // Show success result
  if (state.processResult) {
    return (
      <div className="w-full space-y-4">
        <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center dark:border-green-900 dark:bg-green-950/50">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircle className="h-7 w-7 text-green-600" />
          </div>
          <h2 className="text-lg font-semibold text-green-900">
            {t('result.title')}
          </h2>
          <div className="mt-3 space-y-1">
            <p className="text-sm text-green-700 dark:text-green-500">
              {t('result.paymentNumber')}:{' '}
              <strong>{state.processResult.paymentNumber}</strong>
            </p>
            {state.processResult.receiptNumber && (
              <p className="text-sm text-green-700 dark:text-green-500">
                {t('result.receiptNumber')}:{' '}
                <strong>{state.processResult.receiptNumber}</strong>
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => closeModal()}
          >
            {t('buttons.close')}
          </Button>
          <Button
            color="primary"
            variant="solid"
            className="flex-1 gap-2"
            onClick={handlePrintReceipt}
            isLoading={isPrintingReceipt}
            disabled={isPrintingReceipt}
          >
            <PiPrinter className="h-4 w-4" />
            {t('result.printReceipt')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t('confirmation.title')}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {t('confirmation.description')}
        </p>
      </div>

      {/* Payer Info */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
          <PiUser className="h-4 w-4" />
          {t('confirmation.payer')}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <PiUser className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-medium text-gray-900">
              {state.payerInfo?.name}
            </span>
            <span className="block text-sm text-gray-500">
              {state.payerType === 'student'
                ? t('payer.student')
                : t('payer.benefactor')}
            </span>
          </div>
        </div>
      </div>

      {/* Invoice Allocations */}
      {!state.isAdvancePayment && state.selectedInvoices.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500">
            <PiReceipt className="h-4 w-4" />
            {t('confirmation.invoicesAllocated')}
          </div>
          <div className="space-y-2">
            {state.selectedInvoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between rounded border border-gray-100 bg-gray-50 px-3 py-2"
              >
                <span className="text-sm text-gray-700">
                  {invoice.invoiceNumberFormatted}
                </span>
                <span className="font-medium text-gray-900">
                  {Number(invoice.balanceDue).toFixed(2)} €
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Advance Payment - Smart Top-Up Preview or Pure Credit */}
      {state.isAdvancePayment && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-700 dark:bg-blue-950/30">
          <div className="flex items-start gap-3">
            <PiInfo className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
            <div className="flex-1 space-y-3">
              {isLoadingPreview ? (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <Loader size="sm" />
                  <span>{t('messages.loadingPayerInfo')}</span>
                </div>
              ) : isSmartTopUp && advancePreview ? (
                <>
                  {/* Smart Top-Up Header */}
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">
                      {t('invoices.smartTopUp.title')}
                    </h4>
                    <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                      {t('invoices.smartTopUp.description')}
                    </p>
                  </div>

                  {/* Invoices that will be fully paid */}
                  {advancePreview.invoicesToFullyPay.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        {t('invoices.smartTopUp.willPay')}
                      </p>
                      <ul className="mt-1 space-y-1">
                        {advancePreview.invoicesToFullyPay.map((inv) => (
                          <li
                            key={inv.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="flex items-center gap-2 text-blue-700 dark:text-blue-200">
                              <PiCheckCircle className="h-4 w-4 text-green-600" />
                              {inv.invoiceNumber}
                              {inv.isOverdue && (
                                <Badge variant="flat" color="danger" size="sm">
                                  {t('invoices.overdue')}
                                </Badge>
                              )}
                            </span>
                            <span className="font-medium text-blue-900 dark:text-blue-100">
                              {Number(inv.balanceDue).toFixed(2)} €
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Invoice that will be partially paid */}
                  {advancePreview.invoiceToPartiallyPay && (
                    <div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        {t('invoices.smartTopUp.willPartiallyPay')}
                      </p>
                      <div className="mt-1 rounded-lg bg-blue-100 px-4 py-2 text-sm dark:bg-blue-950">
                        <div className="flex items-center justify-between">
                          <span className="text-blue-700 dark:text-blue-200">
                            {advancePreview.invoiceToPartiallyPay.invoiceNumber}
                            {advancePreview.invoiceToPartiallyPay.isOverdue && (
                              <Badge
                                variant="flat"
                                color="danger"
                                size="sm"
                                className="ml-2"
                              >
                                {t('invoices.overdue')}
                              </Badge>
                            )}
                          </span>
                          <span className="font-medium text-blue-900 dark:text-blue-100">
                            {Number(
                              advancePreview.invoiceToPartiallyPay.amountToPay
                            ).toFixed(2)}{' '}
                            €
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-blue-600 dark:text-blue-200">
                          {t('invoices.smartTopUp.remainingOnInvoice')}:{' '}
                          <span className="font-medium">
                            {Number(
                              advancePreview.invoiceToPartiallyPay
                                .remainingAfterPayment
                            ).toFixed(2)}{' '}
                            €
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Remaining credit after settlement */}
                  {advancePreview.remainingCredit > 0 && (
                    <div className="flex items-center justify-between border-t border-blue-200 pt-2 text-sm dark:border-blue-700">
                      <span className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                        <PiCreditCard className="h-4 w-4" />
                        {t('invoices.smartTopUp.remainingCredit')}
                      </span>
                      <span className="font-semibold text-green-700 dark:text-green-300">
                        +{Number(advancePreview.remainingCredit).toFixed(2)} €
                      </span>
                    </div>
                  )}
                </>
              ) : (
                /* Pure advance payment - no open invoices or Smart Top-Up disabled */
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blue-900 dark:text-blue-100">
                      {t('invoices.advancePayment')}
                    </span>
                    <span className="font-semibold text-blue-900 dark:text-blue-300">
                      {Number(state.advancePaymentAmount).toFixed(2)} €
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-blue-700 dark:text-blue-200">
                    {advancePreview && !advancePreview.hasOpenInvoices
                      ? t('invoices.smartTopUp.noOpenInvoices')
                      : t('invoices.advancePaymentDescription')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Credit Applied */}
      {state.applyCredit && effectiveCredit > 0 && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-700 dark:bg-green-950/30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-green-700 dark:text-green-100">
              {t('confirmation.creditApplied')}
            </span>
            <span className="font-semibold text-green-900 dark:text-green-300">
              -{Number(effectiveCredit).toFixed(2)} €
            </span>
          </div>
        </div>
      )}

      {/* Coupon Applied */}
      {state.appliedCoupon && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-orange-700">
                {t('confirmation.couponApplied')}
              </span>
              <span className="block text-xs text-orange-600">
                {state.appliedCoupon.code} — {state.appliedCoupon.name}
              </span>
            </div>
            <span className="font-semibold text-orange-900">
              -{Number(state.appliedCoupon.discountAmount).toFixed(2)} €
            </span>
          </div>
        </div>
      )}

      {/* Payment Methods */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
        <div className="mb-3 text-sm font-medium text-gray-500">
          {t('confirmation.paymentMethods')}
        </div>
        <div className="space-y-2">
          {state.paymentMethods.map((pm, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded border border-gray-100 bg-gray-50 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-primary">{METHOD_ICONS[pm.method]}</span>
                <span className="text-sm text-gray-700">
                  {t(`payment.methods.${pm.method}`)}
                </span>
              </div>
              <span className="font-medium text-gray-900">
                {Number(pm.amount).toFixed(2)} €
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Totals Summary */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="space-y-2 text-sm">
          {/* Show breakdown for Smart Top-Up */}
          {isSmartTopUp && advancePreview ? (
            <>
              {/* Total being paid towards invoices (payment amount minus remaining credit) */}
              {advancePreview.paymentAmount - advancePreview.remainingCredit >
                0 && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">
                    {t('invoices.smartTopUp.totalOutstanding')}
                  </span>
                  <span className="text-gray-900">
                    {Number(
                      advancePreview.paymentAmount -
                        advancePreview.remainingCredit
                    ).toFixed(2)}{' '}
                    €
                  </span>
                </div>
              )}
              {/* Remaining credit */}
              {advancePreview.remainingCredit > 0 && (
                <div className="flex items-center justify-between text-green-600">
                  <span>{t('invoices.smartTopUp.remainingCredit')}</span>
                  <span>
                    +{Number(advancePreview.remainingCredit).toFixed(2)} €
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Standard display for non-Smart-Top-Up */}
              <div className="flex items-center justify-between">
                <span className="text-gray-500">
                  {state.isAdvancePayment
                    ? t('invoices.advancePayment')
                    : t('invoices.selectedTotal')}
                </span>
                <span className="text-gray-900">
                  {Number(totalDue).toFixed(2)} €
                </span>
              </div>
              {effectiveCredit > 0 && (
                <div className="flex items-center justify-between text-green-600">
                  <span>- {t('confirmation.creditApplied')}</span>
                  <span>-{Number(effectiveCredit).toFixed(2)} €</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex items-center justify-between text-orange-600">
                  <span>- {t('payment.couponDiscount')}</span>
                  <span>-{Number(couponDiscount).toFixed(2)} €</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-gray-500">
                  {t('payment.amountToCollect')}
                </span>
                <span className="text-gray-900">
                  {Number(amountToCollect).toFixed(2)} €
                </span>
              </div>
            </>
          )}
          <div className="border-t border-gray-200 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">
                {t('confirmation.totalCollected')}
              </span>
              <span className="text-xl font-bold text-primary">
                {Number(totalPayment).toFixed(2)} €
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Overpayment Notice */}
      {overpayment > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <PiWarning className="mt-0.5 h-5 w-5 text-blue-600" />
          <div>
            <span className="block font-medium text-blue-900">
              {t('confirmation.overpaymentCredited')}
            </span>
            <span className="block text-sm text-blue-700">
              {Number(overpayment).toFixed(2)} € {t('payment.overpaymentNote')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
