'use client';

import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { Button, Input, Textarea } from 'rizzui';
import {
  PiMoney,
  PiCreditCard,
  PiBank,
  PiGlobe,
  PiPlus,
  PiTrash,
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
  toggleApplyCreditAtom,
  addPaymentMethodAtom,
  removePaymentMethodAtom,
  updatePaymentMethodAmountAtom,
  setNotesAtom,
} from '../store';
import { TPaymentMethod } from '@/data/api/helper/fahrschule/payment-collection-data';
import SwitchComponent from '@/components/ui/switch-component';
import CouponInput from '../coupon-input';

const PAYMENT_METHODS: Array<{ value: TPaymentMethod; icon: React.ReactNode }> =
  [
    { value: 'CASH', icon: <PiMoney className="h-4 w-4" /> },
    { value: 'CARD', icon: <PiCreditCard className="h-4 w-4" /> },
    { value: 'BANK_TRANSFER', icon: <PiBank className="h-4 w-4" /> },
    { value: 'ONLINE', icon: <PiGlobe className="h-4 w-4" /> },
  ];

export default function PaymentDetailsStep() {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  const totalDue = useAtomValue(totalDueAtom);
  const totalPayment = useAtomValue(totalPaymentAtom);
  const amountToCollect = useAtomValue(amountToCollectAtom);
  const overpayment = useAtomValue(overpaymentAtom);
  const effectiveCredit = useAtomValue(effectiveCreditToApplyAtom);
  const couponDiscount = useAtomValue(couponDiscountAtom);

  // Use useSetAtom for write-only atoms to avoid reference changes causing re-renders
  const toggleApplyCredit = useSetAtom(toggleApplyCreditAtom);
  const addPaymentMethod = useSetAtom(addPaymentMethodAtom);
  const removePaymentMethod = useSetAtom(removePaymentMethodAtom);
  const updatePaymentMethodAmount = useSetAtom(updatePaymentMethodAmountAtom);
  const setNotes = useSetAtom(setNotesAtom);

  const [newMethodType, setNewMethodType] = useState<TPaymentMethod>('CASH');
  const [newMethodAmount, setNewMethodAmount] = useState('');

  const handleAddMethod = () => {
    // Round to 2 decimal places to avoid floating point precision issues
    const amount = Math.round((parseFloat(newMethodAmount) || 0) * 100) / 100;
    if (amount > 0) {
      addPaymentMethod({ method: newMethodType, amount });
      setNewMethodAmount('');
    }
  };

  const handleQuickAdd = (method: TPaymentMethod) => {
    // Add full remaining amount with selected method
    // Round to 2 decimal places to avoid floating point precision issues
    const remaining = Math.round((amountToCollect - totalPayment) * 100) / 100;
    if (remaining > 0) {
      addPaymentMethod({ method, amount: remaining });
    }
  };

  const getMethodIcon = (method: TPaymentMethod) => {
    const found = PAYMENT_METHODS.find((m) => m.value === method);
    return found?.icon;
  };

  const availableCredit = state.payerInfo?.availableCredit ?? 0;
  const hasCredit = availableCredit > 0;

  return (
    <div className="space-y-6">
      {/* Step Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t('payment.title')}
        </h2>
        <p className="mt-1 text-sm text-gray-500">{t('payment.description')}</p>
      </div>

      {/* Credit Application Toggle */}
      {hasCredit && (
        <div className="rounded-lg border border-gray-200 bg-green-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="block font-medium text-gray-900 dark:text-gray-0">
                {t('payment.applyCredit')}
              </span>
              <span className="block text-sm text-green-700">
                {t('payment.creditToApply')}:{' '}
                {Number(availableCredit).toFixed(2)} €
              </span>
            </div>
            <SwitchComponent
              checked={state.applyCredit}
              onChange={() => toggleApplyCredit()}
            />
          </div>
        </div>
      )}

      {/* Coupon Input */}
      <CouponInput />

      {/* Amount Summary */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">
              {state.isAdvancePayment
                ? t('invoices.advancePayment')
                : t('invoices.selectedTotal')}
            </span>
            <span className="font-medium text-gray-900">
              {Number(totalDue).toFixed(2)} €
            </span>
          </div>
          {state.applyCredit && effectiveCredit > 0 && (
            <div className="flex items-center justify-between text-green-600">
              <span>- {t('payment.creditToApply')}</span>
              <span>-{Number(effectiveCredit).toFixed(2)} €</span>
            </div>
          )}
          {couponDiscount > 0 && (
            <div className="flex items-center justify-between text-orange-600">
              <span>- {t('payment.couponDiscount')}</span>
              <span>-{Number(couponDiscount).toFixed(2)} €</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">
                {t('payment.amountToCollect')}
              </span>
              <span className="text-lg font-bold text-primary">
                {Number(amountToCollect).toFixed(2)} €
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Payment Method Buttons */}
      {amountToCollect > totalPayment && (
        <div className="space-y-2">
          <span className="block text-sm font-medium text-gray-700">
            {t('payment.paymentMethod')}
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PAYMENT_METHODS.map((method) => (
              <Button
                key={method.value}
                variant="outline"
                onClick={() => handleQuickAdd(method.value)}
                className="flex items-center gap-2"
              >
                {method.icon}
                {t(`payment.methods.${method.value}`)}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Current Payment Methods List */}
      {state.paymentMethods.length > 0 && (
        <div className="space-y-3">
          <span className="block text-sm font-medium text-gray-700">
            {t('payment.paymentMethods')}
          </span>
          {state.paymentMethods.map((pm, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-0 p-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                {getMethodIcon(pm.method)}
              </div>
              <div className="flex-1">
                <span className="block font-medium text-gray-900">
                  {t(`payment.methods.${pm.method}`)}
                </span>
              </div>
              <Input
                color="primary"
                type="number"
                min="0"
                step="0.01"
                value={pm.amount}
                onChange={(e) =>
                  updatePaymentMethodAmount({
                    index,
                    amount: parseFloat(e.target.value) || 0,
                  })
                }
                suffix="€"
                className="w-32"
              />
              <Button
                variant="text"
                color="danger"
                onClick={() => removePaymentMethod(index)}
                className="p-2"
              >
                <PiTrash className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Add Split Payment */}
      {state.paymentMethods.length > 0 && amountToCollect > totalPayment && (
        <div className="space-y-2">
          <span className="block text-sm font-medium text-gray-700">
            {t('payment.addMethod')}
          </span>
          <div className="flex items-center gap-2">
            <select
              value={newMethodType}
              onChange={(e) =>
                setNewMethodType(e.target.value as TPaymentMethod)
              }
              className="w-48 rounded-lg border border-gray-300 bg-gray-0 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {t(`payment.methods.${m.value}`)}
                </option>
              ))}
            </select>
            <Input
              color="primary"
              type="number"
              min="0"
              step="0.01"
              value={newMethodAmount}
              onChange={(e) => setNewMethodAmount(e.target.value)}
              placeholder="0.00"
              suffix="€"
              className="w-32"
            />
            <Button variant="outline" onClick={handleAddMethod}>
              <PiPlus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Payment Total */}
      {state.paymentMethods.length > 0 && (
        <div className="rounded-lg bg-primary/10 p-4">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">
              {t('payment.totalPayment')}
            </span>
            <span className="text-xl font-bold text-primary">
              {Number(totalPayment).toFixed(2)} €
            </span>
          </div>
        </div>
      )}

      {/* Overpayment Notice */}
      {overpayment > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <PiInfo className="mt-0.5 h-5 w-5 text-blue-600" />
          <div>
            <span className="block font-medium text-blue-900">
              {t('payment.overpayment')}
            </span>
            <span className="block text-sm text-blue-700">
              {Number(overpayment).toFixed(2)} € {t('payment.overpaymentNote')}
            </span>
          </div>
        </div>
      )}

      {/* Notes */}
      <div>
        <Textarea
          label={t('payment.notes')}
          color="primary"
          value={state.notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('payment.notesPlaceholder')}
          rows={3}
          className="w-full rounded-lg text-sm"
        />
      </div>
    </div>
  );
}
