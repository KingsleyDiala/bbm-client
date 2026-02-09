'use client';

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Password } from '@/components/ui/password';
import { PinCode } from '@/components/ui/pin-code';
import { Text, Title } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';
import {
  PiShieldCheckBold,
  PiDevicesBold,
  PiTrashBold,
  PiArrowsClockwiseBold,
  PiCopyBold,
  PiCheckBold,
  PiDownloadSimpleBold,
  PiWarningCircleBold,
} from 'react-icons/pi';
import {
  useTwoFactorStatus,
  useDisableTwoFactor,
  useRegenerateBackupCodes,
  useTrustedDevices,
  useRevokeTrustedDevice,
  useRevokeAllTrustedDevices,
} from '@/hooks/api/use-two-factor';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import TwoFactorSetupModal from './two-factor-setup-modal';

export default function SecuritySettingsView() {
  const t = useTranslations('common.security');

  return (
    <div className="mx-auto w-full max-w-screen-lg space-y-8 pt-6 @container">
      <TwoFactorSection />
      <TrustedDevicesSection />
    </div>
  );
}

function TwoFactorSection() {
  const t = useTranslations('common.security');
  const { data: status, isLoading } = useTwoFactorStatus();
  const { openModal, closeModal } = useStackedModal();

  const handleEnableClick = useCallback(() => {
    openModal(<TwoFactorSetupModal onClose={closeModal} />, {
      size: 'lg',
      className: 'max-w-[600px]',
    });
  }, [openModal, closeModal]);

  const handleDisableClick = useCallback(() => {
    openModal(<DisableTwoFactorModal onClose={closeModal} />, {
      size: 'md',
    });
  }, [openModal, closeModal]);

  const handleRegenerateClick = useCallback(() => {
    openModal(<RegenerateBackupCodesModal onClose={closeModal} />, {
      size: 'md',
    });
  }, [openModal, closeModal]);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-1/3 rounded bg-gray-200" />
          <div className="h-4 w-2/3 rounded bg-gray-200" />
          <div className="h-10 w-32 rounded bg-gray-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <PiShieldCheckBold className="h-5 w-5 text-primary" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold text-gray-1000">
              {t('twoFactor.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('twoFactor.description')}
            </Text>
          </div>
        </div>
        <Badge
          variant="flat"
          color={status?.enabled ? 'success' : 'secondary'}
          className="shrink-0"
        >
          {status?.enabled ? t('twoFactor.enabled') : t('twoFactor.disabled')}
        </Badge>
      </div>

      {status?.enabled && (
        <div className="mt-4 space-y-3 rounded-lg bg-gray-50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">{t('twoFactor.method')}</span>
            <span className="font-medium text-gray-700">
              {status.method === 'totp'
                ? 'TOTP (Authenticator App)'
                : status.method}
            </span>
          </div>
          {status.verifiedAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">{t('twoFactor.verifiedAt')}</span>
              <span className="font-medium text-gray-700">
                {new Date(status.verifiedAt).toLocaleDateString()}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
              {t('twoFactor.backupCodesRemaining')}
            </span>
            <span
              className={cn(
                'font-medium',
                status.backupCodesRemaining <= 2
                  ? 'text-red-600'
                  : 'text-gray-700'
              )}
            >
              {status.backupCodesRemaining}
            </span>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {status?.enabled ? (
          <>
            <Button variant="outline" size="sm" onClick={handleRegenerateClick}>
              <PiArrowsClockwiseBold className="mr-2 h-4 w-4" />
              {t('twoFactor.regenerateBackupCodes')}
            </Button>
            <Button
              variant="outline"
              color="danger"
              size="sm"
              onClick={handleDisableClick}
            >
              {t('twoFactor.disable')}
            </Button>
          </>
        ) : (
          <Button size="sm" onClick={handleEnableClick}>
            <PiShieldCheckBold className="mr-2 h-4 w-4" />
            {t('twoFactor.enable')}
          </Button>
        )}
      </div>
    </div>
  );
}

function TrustedDevicesSection() {
  const t = useTranslations('common.security');
  const { data: status } = useTwoFactorStatus();
  const { data: devices, isLoading } = useTrustedDevices();
  const revokeMutation = useRevokeTrustedDevice();
  const revokeAllMutation = useRevokeAllTrustedDevices();

  // Only show trusted devices section if 2FA is enabled
  if (!status?.enabled) return null;

  return (
    <div className="rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
            <PiDevicesBold className="h-5 w-5 text-gray-600" />
          </div>
          <div>
            <Title as="h3" className="text-lg font-semibold text-gray-1000">
              {t('trustedDevices.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('trustedDevices.description')}
            </Text>
          </div>
        </div>
        {devices && devices.length > 0 && (
          <Button
            variant="outline"
            color="danger"
            size="sm"
            onClick={() => revokeAllMutation.mutate()}
            isLoading={revokeAllMutation.isPending}
          >
            {t('trustedDevices.revokeAll')}
          </Button>
        )}
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="animate-pulse space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : devices && devices.length > 0 ? (
          <div className="space-y-3">
            {devices.map((device) => (
              <div
                key={device.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
              >
                <div className="space-y-1">
                  <Text className="font-medium text-gray-700">
                    {device.device_name || device.browser || 'Unknown Device'}
                    {device.os ? ` (${device.os})` : ''}
                  </Text>
                  <div className="flex gap-4 text-xs text-gray-400">
                    {device.ip_address && <span>IP: {device.ip_address}</span>}
                    <span>
                      {t('trustedDevices.trustedSince')}{' '}
                      {new Date(device.trusted_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  color="danger"
                  size="sm"
                  onClick={() => revokeMutation.mutate(device.device_id)}
                  isLoading={revokeMutation.isPending}
                >
                  <PiTrashBold className="mr-1 h-3.5 w-3.5" />
                  {t('trustedDevices.revoke')}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-gray-50 py-8 text-center">
            <Text className="text-sm text-gray-400">
              {t('trustedDevices.noDevices')}
            </Text>
          </div>
        )}
      </div>
    </div>
  );
}

// Disable 2FA Modal content
function DisableTwoFactorModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('common.security.disable');
  const disableMutation = useDisableTwoFactor();
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');

  const handleDisable = useCallback(async () => {
    await disableMutation.mutateAsync({ password, code: code.trim() });
    onClose();
  }, [password, code, disableMutation, onClose]);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <PiWarningCircleBold className="h-6 w-6 text-red-600" />
        </div>
        <Title as="h3" className="text-lg font-semibold">
          {t('title')}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">{t('description')}</Text>
      </div>

      <Password
        label={t('password')}
        placeholder={t('passwordPlaceholder')}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={disableMutation.isPending}
      />

      <div>
        <Text className="mb-1.5 text-sm font-medium text-gray-900">
          {t('code')}
        </Text>
        <PinCode
          variant="outline"
          length={6}
          size="lg"
          type="number"
          setValue={(value) => setCode(String(value))}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onClose}
          disabled={disableMutation.isPending}
        >
          {t('cancel')}
        </Button>
        <Button
          color="danger"
          className="flex-1"
          onClick={handleDisable}
          isLoading={disableMutation.isPending}
          disabled={!password || code.length !== 6}
        >
          {t('confirm')}
        </Button>
      </div>
    </div>
  );
}

// Regenerate Backup Codes Modal content
function RegenerateBackupCodesModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations('common.security.regenerate');
  const regenerateMutation = useRegenerateBackupCodes();
  const [code, setCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const handleRegenerate = useCallback(async () => {
    const codes = await regenerateMutation.mutateAsync({ code: code.trim() });
    setBackupCodes(codes);
  }, [code, regenerateMutation]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [backupCodes]);

  const handleDownload = useCallback(() => {
    const content = `BABM - Backup Codes\n${'='.repeat(
      30
    )}\n\n${backupCodes.join('\n')}\n\nEach code can only be used once.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'babm-backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [backupCodes]);

  if (backupCodes.length > 0) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <Title as="h3" className="text-lg font-semibold">
            {t('title')}
          </Title>
        </div>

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
              <PiCheckBold className="mr-2 h-4 w-4 text-green-500" />
            ) : (
              <PiCopyBold className="mr-2 h-4 w-4" />
            )}
            {copied ? 'Copied!' : 'Copy'}
          </Button>
          <Button variant="outline" className="flex-1" onClick={handleDownload}>
            <PiDownloadSimpleBold className="mr-2 h-4 w-4" />
            Download
          </Button>
        </div>

        <Button className="w-full" onClick={onClose}>
          Done
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <Title as="h3" className="text-lg font-semibold">
          {t('title')}
        </Title>
        <Text className="mt-1 text-sm text-gray-500">{t('description')}</Text>
      </div>

      <div>
        <Text className="mb-1.5 text-sm font-medium text-gray-900">
          {t('code')}
        </Text>
        <PinCode
          variant="outline"
          length={6}
          size="lg"
          type="number"
          setValue={(value) => setCode(String(value))}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          variant="outline"
          className="flex-1"
          onClick={onClose}
          disabled={regenerateMutation.isPending}
        >
          {t('cancel')}
        </Button>
        <Button
          className="flex-1"
          onClick={handleRegenerate}
          isLoading={regenerateMutation.isPending}
          disabled={code.length !== 6}
        >
          {t('confirm')}
        </Button>
      </div>
    </div>
  );
}
