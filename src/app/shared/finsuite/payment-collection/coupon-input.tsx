'use client';

import { useState } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { Button, Input } from 'rizzui';
import { PiTag, PiX, PiCheckCircle } from 'react-icons/pi';
import { useValidateCoupon } from '@/hooks/api/use-coupons';
import {
  paymentWizardAtom,
  totalDueAtom,
  applyCouponAtom,
  removeCouponAtom,
} from './store';

export default function CouponInput() {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  const totalDue = useAtomValue(totalDueAtom);
  const applyCoupon = useSetAtom(applyCouponAtom);
  const removeCoupon = useSetAtom(removeCouponAtom);

  const [couponCode, setCouponCode] = useState('');
  const [error, setError] = useState('');

  const validateCoupon = useValidateCoupon();

  // Only show for student payers
  if (state.payerType !== 'student' || !state.payerId) {
    return null;
  }

  // Already applied
  if (state.appliedCoupon) {
    return (
      <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PiCheckCircle className="h-5 w-5 text-orange-600" />
            <div>
              <span className="block text-sm font-medium text-orange-700">
                {t('payment.couponApplied')}
              </span>
              <span className="block text-xs text-orange-600">
                {state.appliedCoupon.code} — {state.appliedCoupon.name}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-orange-900">
              -{Number(state.appliedCoupon.discountAmount).toFixed(2)} €
            </span>
            <Button
              size="sm"
              variant="text"
              className="text-orange-600 hover:text-orange-800"
              onClick={() => removeCoupon()}
            >
              <PiX className="me-1 h-4 w-4" />
              {t('payment.couponRemove')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleApply = async () => {
    if (!couponCode.trim()) return;

    setError('');

    try {
      const result = await validateCoupon.mutateAsync({
        code: couponCode.trim().toUpperCase(),
        student_id: state.payerId!,
        purchase_amount: totalDue,
      });

      if (result.valid && result.data) {
        applyCoupon({
          couponId: result.data.coupon.id,
          code: result.data.coupon.code,
          name: result.data.coupon.name,
          discountAmount: result.data.discount_amount,
          discountType: result.data.coupon.discount_type,
          discountValue: Number(result.data.coupon.discount_value),
        });
        setCouponCode('');
      } else {
        setError(result.message || 'Invalid coupon');
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || err?.message || 'Invalid coupon'
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <PiTag className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">
          {t('payment.applyCoupon')}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Input
          color="primary"
          type="text"
          value={couponCode}
          onChange={(e) => {
            setCouponCode(e.target.value.toUpperCase());
            setError('');
          }}
          placeholder={t('payment.couponPlaceholder')}
          className="flex-1"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleApply();
            }
          }}
          error={error || undefined}
        />
        <Button
          variant="outline"
          onClick={handleApply}
          disabled={!couponCode.trim() || validateCoupon.isPending}
          isLoading={validateCoupon.isPending}
        >
          {validateCoupon.isPending
            ? t('payment.couponValidating')
            : t('payment.applyCoupon')}
        </Button>
      </div>
    </div>
  );
}
