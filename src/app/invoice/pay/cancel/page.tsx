'use client';

import { useTranslations } from 'next-intl';
import { PiXCircleBold } from 'react-icons/pi';

export default function PaymentCancelPage() {
  const t = useTranslations('standalone-invoice');

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-200 bg-gray-0 p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/30">
        <PiXCircleBold className="h-8 w-8 text-amber-600 dark:text-amber-400" />
      </div>
      <h1 className="mb-2 text-xl font-semibold text-gray-900">
        {t('paymentPages.cancel.title')}
      </h1>
      <p className="mb-6 text-sm text-gray-600">
        {t('paymentPages.cancel.message')}
      </p>
      <p className="text-xs text-gray-400">
        {t('paymentPages.cancel.retryHint')}
      </p>
    </div>
  );
}
