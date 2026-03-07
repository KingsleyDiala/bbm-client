'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { PiCheckCircleBold } from 'react-icons/pi';

function SuccessContent() {
  const t = useTranslations('standalone-invoice');
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  return (
    <div className="w-full max-w-md rounded-xl border border-gray-200 bg-gray-0 p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/30">
        <PiCheckCircleBold className="h-8 w-8 text-green-600 dark:text-green-400" />
      </div>
      <h1 className="mb-2 text-xl font-semibold text-gray-900">
        {t('paymentPages.success.title')}
      </h1>
      <p className="mb-6 text-sm text-gray-600">
        {t('paymentPages.success.message')}
      </p>
      <p className="text-xs text-gray-400">
        {t('paymentPages.success.closeWindow')}
      </p>
      {sessionId && (
        <p className="mt-4 text-xs text-gray-400">
          {t('paymentPages.success.reference')}: {sessionId.slice(0, 16)}...
        </p>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-gray-0 p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 h-16 w-16 animate-pulse rounded-full bg-gray-200" />
          <div className="mx-auto mb-2 h-6 w-48 animate-pulse rounded bg-gray-200" />
          <div className="mx-auto h-4 w-64 animate-pulse rounded bg-gray-200" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
