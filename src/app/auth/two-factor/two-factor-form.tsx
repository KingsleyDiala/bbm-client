'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PinCode } from '@/components/ui/pin-code';
import { Text } from '@/components/ui/text';
import { Checkbox } from '@/components/ui/checkbox';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  PiShieldCheckBold,
  PiEnvelopeSimpleBold,
  PiKeyBold,
  PiArrowLeftBold,
} from 'react-icons/pi';

type VerificationMethod = 'totp' | 'email' | 'backup';

interface TwoFactorApiResponse {
  data?: Record<string, unknown>;
  message?: string;
  error?: string;
}

interface PendingData {
  partialToken: string;
  expiresAt: string;
  account: {
    id: string;
    email: string;
    entity_type: string;
    entity_id: string;
  };
}

export default function TwoFactorForm() {
  const t = useTranslations('auth.twoFactor');
  const router = useRouter();
  const [method, setMethod] = useState<VerificationMethod>('totp');
  const [code, setCode] = useState('');
  const [trustDevice, setTrustDevice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingData, setPendingData] = useState<PendingData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load pending 2FA data from sessionStorage
  useEffect(() => {
    const stored = sessionStorage.getItem('2fa_pending');
    if (!stored) {
      router.replace(routes.auth.signIn);
      return;
    }

    try {
      const data = JSON.parse(stored) as PendingData;

      // Check if session has expired
      if (new Date(data.expiresAt) < new Date()) {
        sessionStorage.removeItem('2fa_pending');
        router.replace(routes.auth.signIn);
        return;
      }

      setPendingData(data);
    } catch {
      sessionStorage.removeItem('2fa_pending');
      router.replace(routes.auth.signIn);
    }
  }, [router]);

  // Focus input when method changes
  useEffect(() => {
    setCode('');
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [method]);

  const handleVerify = useCallback(async () => {
    if (!pendingData || !code.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      let endpoint = '/api/auth/2fa/verify';
      if (method === 'email') endpoint = '/api/auth/2fa/email/verify';
      if (method === 'backup') endpoint = '/api/auth/2fa/backup/verify';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          trustDevice,
          partialToken: pendingData.partialToken,
        }),
        credentials: 'include',
      });

      const result = (await response.json()) as TwoFactorApiResponse;

      if (response.ok && result.data) {
        // Clear pending data
        sessionStorage.removeItem('2fa_pending');
        // Redirect to dashboard - cookies were set by the proxy
        window.location.href = routes.home;
        return;
      }

      // Handle specific error codes
      if (result.error === 'ACCOUNT_LOCKED') {
        setError(result.message || t('errors.tooManyAttempts'));
      } else if (response.status === 401) {
        setError(result.message || t('errors.invalidCode'));
      } else {
        setError(result.message || t('errors.invalidCode'));
      }
    } catch {
      setError(t('errors.invalidCode'));
    } finally {
      setIsLoading(false);
    }
  }, [pendingData, code, method, trustDevice, t]);

  const handleSendEmailCode = useCallback(async () => {
    if (!pendingData) return;

    setIsSendingEmail(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/2fa/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partialToken: pendingData.partialToken,
        }),
        credentials: 'include',
      });

      const result = (await response.json()) as TwoFactorApiResponse;

      if (response.ok) {
        setEmailSent(true);
      } else {
        setError(result.message || t('errors.sendFailed'));
      }
    } catch {
      setError(t('errors.sendFailed'));
    } finally {
      setIsSendingEmail(false);
    }
  }, [pendingData, t]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && code.trim() && !isLoading) {
        handleVerify();
      }
    },
    [code, isLoading, handleVerify]
  );

  if (!pendingData) {
    return null;
  }

  const tabs: { key: VerificationMethod; label: string; icon: React.ReactNode }[] = [
    { key: 'totp', label: t('tabs.totp'), icon: <PiShieldCheckBold className="h-4 w-4" /> },
    { key: 'email', label: t('tabs.email'), icon: <PiEnvelopeSimpleBold className="h-4 w-4" /> },
    { key: 'backup', label: t('tabs.backup'), icon: <PiKeyBold className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center">
        <Text className="text-[28px] font-bold leading-normal text-gray-1000 lg:text-3xl">
          {t('title')}
        </Text>
        <Text className="mt-2 text-gray-500">{t('subtitle')}</Text>
      </div>

      {/* Method tabs */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMethod(tab.key)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-all',
              method === tab.key
                ? 'bg-gray-0 text-gray-1000 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3">
          <Text className="text-sm text-red-600">{error}</Text>
        </div>
      )}

      {/* TOTP method */}
      {method === 'totp' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('totp.description')}
          </Text>
          <div>
            <Text className="mb-1.5 text-sm font-medium text-gray-900">
              {t('totp.label')}
            </Text>
            <PinCode
              variant="outline"
              length={6}
              size="lg"
              type="number"
              setValue={(value) => setCode(String(value))}
            />
          </div>
        </div>
      )}

      {/* Email method */}
      {method === 'email' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('email.description')}
          </Text>
          {!emailSent ? (
            <Button
              className="w-full"
              variant="outline"
              onClick={handleSendEmailCode}
              isLoading={isSendingEmail}
            >
              {t('email.sendCode')}
            </Button>
          ) : (
            <>
              <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3">
                <Text className="text-sm text-green-600">
                  {t('email.codeSent')}
                </Text>
              </div>
              <div>
                <Text className="mb-1.5 text-sm font-medium text-gray-900">
                  {t('email.label')}
                </Text>
                <PinCode
                  variant="outline"
                  length={6}
                  size="lg"
                  type="number"
                  setValue={(value) => setCode(String(value))}
                />
              </div>
              <Button
                variant="text"
                className="w-full text-sm"
                onClick={handleSendEmailCode}
                disabled={isSendingEmail}
              >
                {t('email.resend')}
              </Button>
            </>
          )}
        </div>
      )}

      {/* Backup code method */}
      {method === 'backup' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('backup.description')}
          </Text>
          <Input
            ref={inputRef}
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('backup.placeholder')}
            label={t('backup.label')}
            className="text-center"
            inputClassName="text-center text-lg tracking-widest font-mono"
            disabled={isLoading}
            autoFocus
          />
        </div>
      )}

      {/* Trust device checkbox */}
      <div className="flex items-center justify-center">
        <Checkbox
          checked={trustDevice}
          onChange={() => setTrustDevice(!trustDevice)}
          label={t('trustDevice')}
          className="text-sm"
        />
      </div>

      {/* Verify button */}
      <Button
        className="w-full"
        size="lg"
        onClick={handleVerify}
        isLoading={isLoading}
        disabled={!code.trim() || isLoading || (method === 'email' && !emailSent)}
      >
        {isLoading ? t('verifying') : t('verify')}
      </Button>

      {/* Back to login */}
      <div className="text-center">
        <Button
          variant="text"
          className="text-sm text-gray-500 hover:text-gray-700"
          onClick={() => {
            sessionStorage.removeItem('2fa_pending');
            router.push(routes.auth.signIn);
          }}
        >
          <PiArrowLeftBold className="mr-1 h-4 w-4" />
          {t('backToLogin')}
        </Button>
      </div>
    </div>
  );
}
