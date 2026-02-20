'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PinCode } from '@/components/ui/pin-code';
import { Text } from '@/components/ui/text';
import { Checkbox } from '@/components/ui/checkbox';
import { routes } from '@/config/routes';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  PiCopyBold,
  PiDownloadSimpleBold,
  PiCheckBold,
  PiArrowLeftBold,
  PiWarningCircleBold,
} from 'react-icons/pi';
import { downloadBackupCodes } from '@/utils/download-helpers';

type SetupStep = 'scan' | 'verify' | 'backup';

interface TwoFactorApiResponse {
  data?: {
    qrCodeDataUrl?: string;
    manualEntryKey?: string;
    backupCodes?: string[];
    [key: string]: unknown;
  };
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

export default function TwoFactorSetupForm() {
  const t = useTranslations('auth.twoFactorSetup');
  const router = useRouter();
  const [step, setStep] = useState<SetupStep>('scan');
  const [pendingData, setPendingData] = useState<PendingData | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [manualEntryKey, setManualEntryKey] = useState('');
  const [code, setCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  // Load pending data and initialize setup
  useEffect(() => {
    const initializeSetup = async (partialToken: string) => {
      setIsInitializing(true);
      try {
        const response = await fetch('/api/auth/2fa/setup/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ partialToken }),
          credentials: 'include',
        });

        const result = (await response.json()) as TwoFactorApiResponse;

        if (response.ok && result.data) {
          setQrCodeDataUrl(result.data.qrCodeDataUrl ?? '');
          setManualEntryKey(result.data.manualEntryKey ?? '');
        } else {
          setError(result.message || t('errors.initFailed'));
        }
      } catch {
        setError(t('errors.initFailed'));
      } finally {
        setIsInitializing(false);
      }
    };

    const stored = sessionStorage.getItem('2fa_setup_pending');
    if (!stored) {
      router.replace(routes.auth.signIn);
      return;
    }

    try {
      const data = JSON.parse(stored) as PendingData;

      if (new Date(data.expiresAt) < new Date()) {
        sessionStorage.removeItem('2fa_setup_pending');
        router.replace(routes.auth.signIn);
        return;
      }

      setPendingData(data);
      initializeSetup(data.partialToken);
    } catch {
      sessionStorage.removeItem('2fa_setup_pending');
      router.replace(routes.auth.signIn);
    }
  }, [router, t]);

  const handleVerifySetup = useCallback(async () => {
    if (!pendingData || !code.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/2fa/setup/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          partialToken: pendingData.partialToken,
        }),
        credentials: 'include',
      });

      const result = (await response.json()) as TwoFactorApiResponse;

      if (response.ok && result.data?.backupCodes) {
        setBackupCodes(result.data.backupCodes);
        setStep('backup');
      } else {
        setError(result.message || t('errors.verifyFailed'));
      }
    } catch {
      setError(t('errors.verifyFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [pendingData, code, t]);

  const handleComplete = useCallback(async () => {
    if (!pendingData) return;

    setIsLoading(true);
    setError(null);

    try {
      // Now verify with the 2FA code to complete login and get full tokens
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          partialToken: pendingData.partialToken,
        }),
        credentials: 'include',
      });

      const result = (await response.json()) as TwoFactorApiResponse;

      if (response.ok && result.data) {
        sessionStorage.removeItem('2fa_setup_pending');
        window.location.href = routes.home;
        return;
      }

      // If the original TOTP code has expired, let user know
      setError(result.message || t('errors.sessionExpired'));
    } catch {
      setError(t('errors.sessionExpired'));
    } finally {
      setIsLoading(false);
    }
  }, [pendingData, code, t]);

  const handleCopyBackupCodes = useCallback(() => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [backupCodes]);

  const handleDownloadBackupCodes = useCallback(() => {
    downloadBackupCodes(backupCodes, {
      title: t('backupStep.downloadTitle'),
      singleUseNote: t('backupStep.singleUseNote'),
      storeNote: t('backupStep.storeNote'),
    });
  }, [backupCodes, t]);

  if (!pendingData) return null;

  const steps: { key: SetupStep; label: string }[] = [
    { key: 'scan', label: t('steps.scan') },
    { key: 'verify', label: t('steps.verify') },
    { key: 'backup', label: t('steps.backup') },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="text-center">
        <Text className="text-[28px] font-bold leading-normal text-gray-1000 lg:text-3xl">
          {t('title')}
        </Text>
        <Text className="mt-2 text-sm text-gray-500">{t('subtitle')}</Text>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium',
                i <= currentStepIndex
                  ? 'bg-primary text-gray-0'
                  : 'bg-gray-200 text-gray-500'
              )}
            >
              {i < currentStepIndex ? (
                <PiCheckBold className="h-4 w-4" />
              ) : (
                i + 1
              )}
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 w-8',
                  i < currentStepIndex ? 'bg-primary' : 'bg-gray-200'
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3">
          <Text className="text-sm text-red-600">{error}</Text>
        </div>
      )}

      {/* Step 1: Scan QR Code */}
      {step === 'scan' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('scan.description')}
          </Text>

          {isInitializing ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
            </div>
          ) : qrCodeDataUrl ? (
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code"
                  className="h-48 w-48"
                />
              </div>

              {/* Manual entry key */}
              <div className="w-full">
                <Text className="mb-1 text-center text-xs text-gray-400">
                  {t('scan.manualEntry')}
                </Text>
                <div className="flex items-center justify-center gap-2 rounded-lg bg-gray-100 px-4 py-2">
                  <code className="select-all break-all text-sm font-mono text-gray-700">
                    {manualEntryKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(manualEntryKey);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="shrink-0 text-gray-400 hover:text-gray-600"
                  >
                    {copied ? (
                      <PiCheckBold className="h-4 w-4 text-green-500" />
                    ) : (
                      <PiCopyBold className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <Button
            className="w-full"
            size="lg"
            onClick={() => setStep('verify')}
            disabled={isInitializing || !qrCodeDataUrl}
          >
            {t('continue')}
          </Button>
        </div>
      )}

      {/* Step 2: Verify TOTP Code */}
      {step === 'verify' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('verifyStep.description')}
          </Text>

          <div>
            <Text className="mb-1.5 text-sm font-medium text-gray-900">
              {t('verifyStep.label')}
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
            className="w-full"
            size="lg"
            onClick={handleVerifySetup}
            isLoading={isLoading}
            disabled={code.length !== 6 || isLoading}
          >
            {t('continue')}
          </Button>
        </div>
      )}

      {/* Step 3: Backup Codes */}
      {step === 'backup' && (
        <div className="space-y-4">
          {/* Warning */}
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <PiWarningCircleBold className="h-5 w-5 shrink-0 text-amber-600" />
            <Text className="text-sm font-medium text-amber-700">
              {t('backupStep.warning')}
            </Text>
          </div>

          <Text className="text-center text-sm text-gray-500">
            {t('backupStep.description')}
          </Text>

          {/* Backup codes grid */}
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            {backupCodes.map((bCode, i) => (
              <div
                key={i}
                className="rounded bg-gray-0 px-3 py-2 text-center font-mono text-sm text-gray-700"
              >
                {bCode}
              </div>
            ))}
          </div>

          {/* Copy/Download buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleCopyBackupCodes}
            >
              {copied ? (
                <>
                  <PiCheckBold className="mr-2 h-4 w-4 text-green-500" />
                  {t('backupStep.copied')}
                </>
              ) : (
                <>
                  <PiCopyBold className="mr-2 h-4 w-4" />
                  {t('backupStep.copy')}
                </>
              )}
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleDownloadBackupCodes}
            >
              <PiDownloadSimpleBold className="mr-2 h-4 w-4" />
              {t('backupStep.download')}
            </Button>
          </div>

          {/* Acknowledge checkbox */}
          <div className="flex items-center justify-center">
            <Checkbox
              checked={acknowledged}
              onChange={() => setAcknowledged(!acknowledged)}
              label={t('backupStep.acknowledge')}
              className="text-sm"
            />
          </div>

          {/* Complete button */}
          <Button
            className="w-full"
            size="lg"
            onClick={handleComplete}
            isLoading={isLoading}
            disabled={!acknowledged || isLoading}
          >
            {isLoading ? t('completing') : t('complete')}
          </Button>
        </div>
      )}

      {/* Back to login (only on step 1) */}
      {step === 'scan' && (
        <div className="text-center">
          <Button
            variant="text"
            className="text-sm text-gray-500 hover:text-gray-700"
            onClick={() => {
              sessionStorage.removeItem('2fa_setup_pending');
              router.push(routes.auth.signIn);
            }}
          >
            <PiArrowLeftBold className="mr-1 h-4 w-4" />
            {t('backToLogin')}
          </Button>
        </div>
      )}
    </div>
  );
}
