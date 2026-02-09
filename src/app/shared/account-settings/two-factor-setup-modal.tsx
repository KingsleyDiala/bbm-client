'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text, Title } from '@/components/ui/text';
import { Checkbox } from '@/components/ui/checkbox';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  PiCopyBold,
  PiDownloadSimpleBold,
  PiCheckBold,
  PiWarningCircleBold,
} from 'react-icons/pi';
import {
  useInitTwoFactorSetup,
  useVerifyTwoFactorSetup,
} from '@/hooks/api/use-two-factor';

type SetupStep = 'scan' | 'verify' | 'backup';

interface TwoFactorSetupModalProps {
  onClose: () => void;
}

export default function TwoFactorSetupModal({ onClose }: TwoFactorSetupModalProps) {
  const t = useTranslations('auth.twoFactorSetup');
  const [step, setStep] = useState<SetupStep>('scan');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [manualEntryKey, setManualEntryKey] = useState('');
  const [code, setCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initMutation = useInitTwoFactorSetup();
  const verifyMutation = useVerifyTwoFactorSetup();

  // Initialize setup on mount
  useEffect(() => {
    initMutation.mutate(undefined, {
      onSuccess: (data) => {
        setQrCodeDataUrl(data.qrCodeDataUrl);
        setManualEntryKey(data.manualEntryKey);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerify = useCallback(async () => {
    if (code.length !== 6) return;
    setError(null);

    verifyMutation.mutate(
      { code: code.trim() },
      {
        onSuccess: (data) => {
          setBackupCodes(data.backupCodes);
          setStep('backup');
        },
        onError: (err: any) => {
          setError(err?.response?.data?.message || t('errors.verifyFailed'));
        },
      }
    );
  }, [code, verifyMutation, t]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [backupCodes]);

  const handleDownload = useCallback(() => {
    const content = `BABM - Backup Codes\n${'='.repeat(30)}\n\n${backupCodes.join('\n')}\n\nEach code can only be used once.\nStore these codes in a safe place.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'babm-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [backupCodes]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && code.length === 6 && !verifyMutation.isPending) {
        handleVerify();
      }
    },
    [code, verifyMutation.isPending, handleVerify]
  );

  const steps: { key: SetupStep; label: string }[] = [
    { key: 'scan', label: t('steps.scan') },
    { key: 'verify', label: t('steps.verify') },
    { key: 'backup', label: t('steps.backup') },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="text-center">
        <Title as="h3" className="text-lg font-semibold text-gray-1000">
          {t('title')}
        </Title>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.key}>
            <div
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium',
                i <= currentStepIndex
                  ? 'bg-primary text-gray-0'
                  : 'bg-gray-200 text-gray-500'
              )}
            >
              {i < currentStepIndex ? <PiCheckBold className="h-3.5 w-3.5" /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  'h-0.5 w-6',
                  i < currentStepIndex ? 'bg-primary' : 'bg-gray-200'
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Error */}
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

          {initMutation.isPending ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
            </div>
          ) : qrCodeDataUrl ? (
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrCodeDataUrl} alt="QR Code" className="h-48 w-48" />
              </div>

              <div className="w-full">
                <Text className="mb-1 text-center text-xs text-gray-400">
                  {t('scan.manualEntry')}
                </Text>
                <div className="flex items-center justify-center gap-2 rounded-lg bg-gray-100 px-4 py-2">
                  <code className="select-all break-all font-mono text-sm text-gray-700">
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
            onClick={() => setStep('verify')}
            disabled={initMutation.isPending || !qrCodeDataUrl}
          >
            {t('continue')}
          </Button>
        </div>
      )}

      {/* Step 2: Verify Code */}
      {step === 'verify' && (
        <div className="space-y-4">
          <Text className="text-center text-sm text-gray-500">
            {t('verifyStep.description')}
          </Text>

          <Input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            onKeyDown={handleKeyDown}
            placeholder={t('verifyStep.placeholder')}
            label={t('verifyStep.label')}
            className="text-center"
            inputClassName="text-center text-lg tracking-[0.5em] font-mono"
            disabled={verifyMutation.isPending}
            autoFocus
          />

          <Button
            className="w-full"
            onClick={handleVerify}
            isLoading={verifyMutation.isPending}
            disabled={code.length !== 6}
          >
            {t('continue')}
          </Button>
        </div>
      )}

      {/* Step 3: Backup Codes */}
      {step === 'backup' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <PiWarningCircleBold className="h-5 w-5 shrink-0 text-amber-600" />
            <Text className="text-sm font-medium text-amber-700">
              {t('backupStep.warning')}
            </Text>
          </div>

          <Text className="text-center text-sm text-gray-500">
            {t('backupStep.description')}
          </Text>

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

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={handleCopy}>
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
            <Button variant="outline" className="flex-1" onClick={handleDownload}>
              <PiDownloadSimpleBold className="mr-2 h-4 w-4" />
              {t('backupStep.download')}
            </Button>
          </div>

          <div className="flex items-center justify-center">
            <Checkbox
              checked={acknowledged}
              onChange={() => setAcknowledged(!acknowledged)}
              label={t('backupStep.acknowledge')}
              className="text-sm"
            />
          </div>

          <Button
            className="w-full"
            onClick={onClose}
            disabled={!acknowledged}
          >
            {t('complete')}
          </Button>
        </div>
      )}
    </div>
  );
}
