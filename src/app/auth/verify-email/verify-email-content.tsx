'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Text } from '@/components/ui/text';
import { authApiHelper } from '@/data/api/helper/auth';
import { useAuthTranslation } from '@/hooks/use-translation';
import { PiCheckCircle, PiXCircle, PiEnvelope } from 'react-icons/pi';
import { Loader } from '@/components/ui/loader';

export default function VerifyEmailContent() {
  const { t } = useAuthTranslation();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );
  const [errorMessage, setErrorMessage] = useState<string>('');

  const verifyEmail = useCallback(
    async (token: string) => {
      try {
        await authApiHelper.verifyStudentEmail(token);
        setStatus('success');
      } catch (error: unknown) {
        setStatus('error');
        const axiosError = error as {
          response?: {
            status?: number;
            data?: { message?: string };
          };
        };

        if (axiosError.response?.status === 400) {
          setErrorMessage(
            axiosError.response?.data?.message ||
              t('pages.verifyEmail.invalidToken')
          );
        } else if (axiosError.response?.status === 409) {
          // Already verified - still show success
          setStatus('success');
        } else {
          setErrorMessage(
            axiosError.response?.data?.message ||
              t('pages.verifyEmail.invalidToken')
          );
        }
      }
    },
    [t]
  );

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setErrorMessage(t('pages.verifyEmail.invalidToken'));
      return;
    }
    verifyEmail(token);
  }, [searchParams, verifyEmail, t]);

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <Loader size="xl" />
        <Text className="mt-4 text-gray-500">
          {t('pages.verifyEmail.verifying')}
        </Text>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="text-center">
        <div className="mb-6 flex justify-center lg:mb-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircle className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <h2 className="mb-4 text-xl font-semibold text-green-600 lg:text-2xl">
          {t('pages.verifyEmail.successTitle')}
        </h2>
        <div className="mb-6 rounded-lg bg-blue-50 p-4">
          <div className="flex items-center justify-center gap-2 text-blue-700">
            <PiEnvelope className="h-5 w-5" />
            <Text className="font-medium">
              {t('pages.verifyEmail.checkInbox')}
            </Text>
          </div>
          <Text className="mt-2 text-gray-600">
            {t('pages.verifyEmail.successMessage')}
          </Text>
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="text-center">
      <div className="mb-6 flex justify-center lg:mb-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <PiXCircle className="h-12 w-12 text-red-600" />
        </div>
      </div>
      <h2 className="mb-4 text-xl font-semibold text-red-600 lg:text-2xl">
        {t('pages.verifyEmail.errorTitle')}
      </h2>
      <Text className="mb-6 text-gray-500">{errorMessage}</Text>
      <Text className="text-sm text-gray-400">
        {t('pages.verifyEmail.contactSupport')}
      </Text>
    </div>
  );
}
