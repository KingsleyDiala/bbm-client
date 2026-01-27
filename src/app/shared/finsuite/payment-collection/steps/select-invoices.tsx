'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { useDebounce } from '@/hooks/use-debounce';
import { Input, Loader, Badge } from 'rizzui';
import {
  PiWarning,
  PiReceipt,
  PiInfo,
  PiCheckCircle,
  PiCreditCard,
} from 'react-icons/pi';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  useUnpaidInvoices,
  useAdvancePaymentPreview,
  usePaymentCollectionSettings,
} from '@/hooks/api/use-payment-collection';
import {
  paymentWizardAtom,
  setSelectedInvoicesAtom,
  setAdvancePaymentAtom,
  totalDueAtom,
} from '../store';
import SwitchComponent from '@/components/ui/switch-component';
import CheckboxComponent from '@/components/ui/checkbox-component';

export default function SelectInvoicesStep() {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  // Use useSetAtom for write-only atoms to avoid reference changes causing re-renders
  const setSelectedInvoices = useSetAtom(setSelectedInvoicesAtom);
  const setAdvancePayment = useSetAtom(setAdvancePaymentAtom);
  const totalDue = useAtomValue(totalDueAtom);

  const [selectedIds, setSelectedIds] = useState<string[]>(
    state.selectedInvoiceIds
  );
  const [isAdvanceMode, setIsAdvanceMode] = useState(state.isAdvancePayment);
  const [advanceAmount, setAdvanceAmount] = useState(
    state.advancePaymentAmount.toString()
  );

  // Debounce advance amount to prevent excessive API calls on every keystroke
  const debouncedAdvanceAmount = useDebounce(advanceAmount, 500);

  // Fetch unpaid invoices
  const {
    data: invoices = [],
    isLoading,
    error,
  } = useUnpaidInvoices(state.payerType, state.payerId);

  // Fetch payment collection settings
  const { data: settings } = usePaymentCollectionSettings();

  // Fetch advance payment preview (Smart Top-Up)
  // Use debounced value for API call to prevent excessive requests
  const debouncedParsedAmount = parseFloat(debouncedAdvanceAmount) || 0;
  // Use immediate value for UI display
  const parsedAdvanceAmount = parseFloat(advanceAmount) || 0;
  const { data: advancePreview, isLoading: isLoadingPreview } =
    useAdvancePaymentPreview(
      state.payerType,
      state.payerId,
      isAdvanceMode &&
        debouncedParsedAmount > 0 &&
        settings?.autoApplyCreditToInvoices
        ? debouncedParsedAmount
        : null
    );

  // Create a stable reference to invoices using a ref
  const invoicesRef = useRef(invoices);
  invoicesRef.current = invoices;

  // Create a stable key based on invoice IDs to detect actual data changes
  const invoicesKey = useMemo(
    () => invoices.map((inv) => inv.id).join(','),
    [invoices]
  );

  // Update store when selection changes - use invoicesKey for stable dependency
  useEffect(() => {
    if (isAdvanceMode) {
      const amount = parseFloat(advanceAmount) || 0;
      setAdvancePayment(amount);
    } else {
      const currentInvoices = invoicesRef.current;
      const selected = currentInvoices.filter((inv) =>
        selectedIds.includes(inv.id)
      );
      setSelectedInvoices({ invoiceIds: selectedIds, invoices: selected });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds, isAdvanceMode, advanceAmount, invoicesKey]);

  const handleInvoiceToggle = (invoiceId: string) => {
    setSelectedIds((prev) =>
      prev.includes(invoiceId)
        ? prev.filter((id) => id !== invoiceId)
        : [...prev, invoiceId]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === invoices.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(invoices.map((inv) => inv.id));
    }
  };

  const handleAdvanceModeToggle = () => {
    const newValue = !isAdvanceMode;
    setIsAdvanceMode(newValue);
    if (newValue) {
      setSelectedIds([]);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd.MM.yyyy', { locale: de });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-center text-red-700">
        {t('messages.loadError')}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t('invoices.title')}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {t('invoices.description')}
        </p>
      </div>

      {/* Advance Payment Toggle */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div>
          <span className="block font-medium text-gray-900">
            {t('invoices.advancePayment')}
          </span>
          <span className="block text-sm text-gray-500">
            {t('invoices.advancePaymentDescription')}
          </span>
        </div>
        <SwitchComponent
          checked={isAdvanceMode}
          onChange={handleAdvanceModeToggle}
        />
      </div>

      {/* Advance Payment Input */}
      {isAdvanceMode && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {t('invoices.advanceAmount')}
            </label>
            <Input
              color="primary"
              type="number"
              min="0"
              step="0.01"
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(e.target.value)}
              placeholder={t('invoices.advanceAmountPlaceholder')}
              suffix="€"
              className="max-w-xs"
            />
          </div>

          {/* Smart Top-Up Preview */}
          {parsedAdvanceAmount > 0 && settings?.autoApplyCreditToInvoices && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/30">
              <div className="flex items-start gap-3">
                <PiInfo className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
                <div className="flex-1 space-y-3">
                  <div>
                    <h4 className="font-medium text-blue-900">
                      {t('invoices.smartTopUp.title')}
                    </h4>
                    <p className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                      {t('invoices.smartTopUp.description')}
                    </p>
                  </div>

                  {isLoadingPreview ? (
                    <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-200">
                      <Loader size="sm" />
                      <span>Lade Vorschau...</span>
                    </div>
                  ) : advancePreview ? (
                    <div className="space-y-3">
                      {/* No open invoices - pure credit */}
                      {!advancePreview.hasOpenInvoices && (
                        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                          <PiCreditCard className="h-4 w-4" />
                          <span>{t('invoices.smartTopUp.noOpenInvoices')}</span>
                        </div>
                      )}

                      {/* Invoices that will be fully paid */}
                      {advancePreview.invoicesToFullyPay.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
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
                                    <Badge
                                      variant="flat"
                                      color="danger"
                                      size="sm"
                                    >
                                      {t('invoices.overdue')}
                                    </Badge>
                                  )}
                                </span>
                                <span className="font-medium text-blue-900 dark:text-blue-300">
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
                          <p className="text-sm font-medium text-blue-800 dark:text-blue-100">
                            {t('invoices.smartTopUp.willPartiallyPay')}
                          </p>
                          <div className="mt-1 rounded-lg bg-blue-100 px-4 py-2 text-sm dark:bg-blue-950">
                            <div className="flex items-center justify-between">
                              <span className="text-blue-700 dark:text-blue-200">
                                {
                                  advancePreview.invoiceToPartiallyPay
                                    .invoiceNumber
                                }
                                {advancePreview.invoiceToPartiallyPay
                                  .isOverdue && (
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
                                  advancePreview.invoiceToPartiallyPay
                                    .amountToPay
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
                        <div className="flex items-center justify-between border-t border-blue-200 pt-2 text-sm">
                          <span className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                            <PiCreditCard className="h-4 w-4" />
                            {t('invoices.smartTopUp.remainingCredit')}
                          </span>
                          <span className="font-semibold text-green-700 dark:text-green-200">
                            +{Number(advancePreview.remainingCredit).toFixed(2)}{' '}
                            €
                          </span>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Invoice List */}
      {!isAdvanceMode && (
        <div className="space-y-4">
          {invoices.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
              <PiReceipt className="mx-auto h-12 w-12 text-gray-400" />
              <p className="mt-2 text-gray-500">{t('invoices.noInvoices')}</p>
            </div>
          ) : (
            <>
              {/* Select All */}
              <div className="flex items-center justify-between border-b border-gray-200 px-3 pb-3">
                <CheckboxComponent
                  checked={selectedIds.length === invoices.length}
                  onChange={() => handleSelectAll()}
                  label={`${selectedIds.length} / ${invoices.length} ${t(
                    'invoices.selectedTotal'
                  )}`}
                />
                <span className="text-sm font-semibold text-gray-900">
                  {Number(totalDue).toFixed(2)} €
                </span>
              </div>

              {/* Invoice Items */}
              <div className="space-y-3">
                {invoices.map((invoice) => {
                  const isSelected = selectedIds.includes(invoice.id);

                  return (
                    <div
                      key={invoice.id}
                      onClick={() => handleInvoiceToggle(invoice.id)}
                      className={cn(
                        'cursor-pointer rounded-lg border-2 p-4 transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-primary'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <CheckboxComponent
                          checked={isSelected}
                          onChange={() => handleInvoiceToggle(invoice.id)}
                          className="mt-1"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-900">
                              {invoice.invoiceNumberFormatted}
                            </span>
                            {invoice.isOverdue && (
                              <Badge variant="flat" color="danger" size="sm">
                                <PiWarning className="mr-1 h-3 w-3" />
                                {t('invoices.overdue')}
                              </Badge>
                            )}
                          </div>

                          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-5">
                            <div>
                              <span className="text-gray-500">
                                {t('invoices.customerNumberShort')}
                              </span>
                              <span className="ml-1 text-gray-900">
                                {invoice.customerNumber}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {t('invoices.issueDateShort')}
                              </span>
                              <span className="ml-1 text-gray-900">
                                {formatDate(invoice.issueDate)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {t('invoices.dueDateShort')}
                              </span>
                              <span
                                className={cn(
                                  'ml-1',
                                  invoice.isOverdue
                                    ? 'font-medium text-red-600'
                                    : 'text-gray-900'
                                )}
                              >
                                {formatDate(invoice.dueDate)}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {t('invoices.totalAmountShort')}
                              </span>
                              <span className="ml-1 text-gray-900">
                                {Number(invoice.totalAmount).toFixed(2)} €
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">
                                {t('invoices.balanceDueShort')}
                              </span>
                              <span className="ml-1 font-semibold text-gray-900">
                                {Number(invoice.balanceDue).toFixed(2)} €
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* Selected Total Summary */}
      {(selectedIds.length > 0 || isAdvanceMode) && (
        <div className="rounded-lg bg-primary/10 p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">
              {isAdvanceMode
                ? t('invoices.advancePayment')
                : t('invoices.selectedTotal')}
            </span>
            <span className="text-xl font-bold text-primary">
              {Number(totalDue).toFixed(2)} €
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
