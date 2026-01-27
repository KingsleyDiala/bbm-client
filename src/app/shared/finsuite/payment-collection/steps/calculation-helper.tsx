'use client';

import { useState, useMemo } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { Input, Button, Badge } from 'rizzui';
import { PiCalculator, PiMoney, PiCoins } from 'react-icons/pi';
import {
  paymentWizardAtom,
  amountToCollectAtom,
  setCalculationDataAtom,
} from '../store';

// Common Euro denominations
const DENOMINATIONS = {
  bills: [500, 200, 100, 50, 20, 10, 5],
  coins: [2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01],
};

interface DenominationBreakdown {
  [key: string]: number;
}

export default function CalculationHelperStep() {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  const amountToCollect = useAtomValue(amountToCollectAtom);
  // Use useSetAtom for write-only atoms to avoid reference changes causing re-renders
  const setCalculationData = useSetAtom(setCalculationDataAtom);

  const [amountGiven, setAmountGiven] = useState(
    state.calculationData?.amountGiven?.toString() || ''
  );
  const [breakdown] = useState<DenominationBreakdown>(
    state.calculationData?.denominationBreakdown || {}
  );
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Calculate change due
  const changeDue = useMemo(() => {
    const given = parseFloat(amountGiven) || 0;
    return Math.max(0, given - amountToCollect);
  }, [amountGiven, amountToCollect]);

  // Calculate optimal change breakdown
  const optimalChange = useMemo(() => {
    if (changeDue <= 0) return {};

    let remaining = Math.round(changeDue * 100) / 100;
    const result: DenominationBreakdown = {};

    // Process bills first, then coins
    [...DENOMINATIONS.bills, ...DENOMINATIONS.coins].forEach((denom) => {
      if (remaining >= denom) {
        const count = Math.floor(remaining / denom);
        if (count > 0) {
          result[denom.toString()] = count;
          remaining = Math.round((remaining - count * denom) * 100) / 100;
        }
      }
    });

    return result;
  }, [changeDue]);

  // Update calculation data in store
  const handleAmountChange = (value: string) => {
    setAmountGiven(value);
    const given = parseFloat(value) || 0;
    setCalculationData({
      amountGiven: given,
      changeDue: Math.max(0, given - amountToCollect),
      denominationBreakdown: breakdown,
    });
  };

  // Quick amount buttons
  const quickAmounts = useMemo(() => {
    const amounts: number[] = [];
    const base = Math.ceil(amountToCollect);

    // Round up to nearest 5, 10, 20, 50, 100
    [5, 10, 20, 50, 100, 200].forEach((roundTo) => {
      const rounded = Math.ceil(base / roundTo) * roundTo;
      if (rounded >= amountToCollect && !amounts.includes(rounded)) {
        amounts.push(rounded);
      }
    });

    return amounts.slice(0, 4);
  }, [amountToCollect]);

  const formatDenomination = (denom: number) => {
    if (denom >= 1) {
      return `${denom} €`;
    }
    return `${Math.round(denom * 100)} ct`;
  };

  // Get cash payment amount from methods
  const cashAmount = state.paymentMethods
    .filter((pm) => pm.method === 'CASH')
    .reduce((sum, pm) => sum + pm.amount, 0);

  return (
    <div className="space-y-6">
      {/* Step Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          {t('calculation.title')}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {t('calculation.description')}
        </p>
      </div>

      {/* Cash Payment Summary */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
              <PiMoney className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm text-gray-500">
                {t('payment.methods.CASH')}
              </span>
              <span className="text-lg font-semibold text-gray-900">
                {cashAmount.toFixed(2)} €
              </span>
            </div>
          </div>
          <Badge color="success" variant="flat">
            {t('payment.amountToCollect')}
          </Badge>
        </div>
      </div>

      {/* Amount Received Input */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          {t('calculation.amountReceived')}
        </label>
        <div className="flex items-center gap-3">
          <Input
            color="primary"
            type="number"
            min="0"
            step="0.01"
            value={amountGiven}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder={t('calculation.amountReceivedPlaceholder')}
            suffix="€"
            className="flex-1"
            size="lg"
          />
        </div>

        {/* Quick Amount Buttons */}
        <div className="flex flex-wrap gap-2">
          {quickAmounts.map((amount) => (
            <Button
              key={amount}
              variant="outline"
              size="sm"
              onClick={() => handleAmountChange(amount.toString())}
              className={cn(
                parseFloat(amountGiven) === amount &&
                  'border-primary bg-primary/5'
              )}
            >
              {amount.toFixed(0)} €
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleAmountChange(Number(amountToCollect).toFixed(2))
            }
            className={cn(
              parseFloat(amountGiven) === amountToCollect &&
                'border-primary bg-primary/5'
            )}
          >
            {t('payment.amountToCollect')}: {Number(amountToCollect).toFixed(2)}{' '}
            €
          </Button>
        </div>
      </div>

      {/* Change Due Display */}
      <div
        className={cn(
          'rounded-lg p-6 text-center',
          changeDue > 0
            ? 'border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30'
            : 'border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30'
        )}
      >
        <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
          <PiCoins className="h-4 w-4" />
          {t('calculation.changeDue')}
        </div>
        <div
          className={cn(
            'mt-2 text-4xl font-bold',
            changeDue > 0 ? 'text-amber-700' : 'text-green-700'
          )}
        >
          {changeDue.toFixed(2)} €
        </div>
        {changeDue === 0 && parseFloat(amountGiven) > 0 && (
          <p className="mt-2 text-sm text-green-600">Passend bezahlt</p>
        )}
      </div>

      {/* Denomination Breakdown */}
      {changeDue > 0 && (
        <div className="space-y-3">
          <Button
            variant="outline"
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="w-full justify-between"
          >
            <div className="flex items-center gap-2">
              <PiCalculator className="h-4 w-4" />
              {t('calculation.breakdown')}
            </div>
            <span className="text-gray-400">{showBreakdown ? '−' : '+'}</span>
          </Button>

          {showBreakdown && (
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <p className="mb-3 text-sm text-gray-500">
                {t('calculation.breakdownDescription')}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.keys(optimalChange).length > 0 ? (
                  Object.entries(optimalChange).map(([denom, count]) => (
                    <div
                      key={denom}
                      className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2"
                    >
                      <span className="font-medium text-gray-900">
                        {formatDenomination(parseFloat(denom))}
                      </span>
                      <Badge color="primary" variant="flat">
                        ×{count}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="col-span-full text-center text-sm text-gray-500">
                    Kein Rückgeld erforderlich
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transaction Notes */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {t('calculation.notes')}
        </label>
        <textarea
          value={state.notes}
          readOnly
          placeholder="..."
          rows={2}
          className="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm text-gray-600"
        />
      </div>
    </div>
  );
}
