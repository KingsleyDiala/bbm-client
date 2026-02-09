import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';

const QUERY_KEY_2FA_STATUS = '2fa-status';
const QUERY_KEY_TRUSTED_DEVICES = 'trusted-devices';

// Types
export interface TwoFactorStatus {
  enabled: boolean;
  method: string | null;
  verifiedAt: string | null;
  backupCodesRemaining: number;
}

export interface TrustedDevice {
  id: string;
  device_id: string;
  device_name: string | null;
  browser: string | null;
  os: string | null;
  ip_address: string | null;
  trusted_at: string;
  last_used_at: string | null;
  expires_at: string;
}

export interface SetupInitResult {
  qrCodeDataUrl: string;
  manualEntryKey: string;
}

export interface SetupVerifyResult {
  backupCodes: string[];
}

/**
 * Hook to get 2FA status for the current account
 */
export function useTwoFactorStatus() {
  return useQuery<TwoFactorStatus>({
    queryKey: [QUERY_KEY_2FA_STATUS],
    queryFn: async () => {
      const response = await apiClient.get('/2fa/status');
      return response.data.data;
    },
  });
}

/**
 * Hook to initialize 2FA setup (generates QR code)
 */
export function useInitTwoFactorSetup() {
  const t = useTranslations('common.security');

  return useMutation<SetupInitResult, Error>({
    mutationFn: async () => {
      const response = await apiClient.post('/2fa/setup/init');
      return response.data.data;
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.initFailed')
      );
    },
  });
}

/**
 * Hook to verify TOTP code and enable 2FA
 */
export function useVerifyTwoFactorSetup() {
  const queryClient = useQueryClient();
  const t = useTranslations('common.security');

  return useMutation<SetupVerifyResult, Error, { code: string }>({
    mutationFn: async ({ code }) => {
      const response = await apiClient.post('/2fa/setup/verify', { code });
      return response.data.data;
    },
    onSuccess: (_, __, ___) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_2FA_STATUS] });
      toast.success(t('twoFactorEnabled'));
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.verifyFailed')
      );
    },
  });
}

/**
 * Hook to disable 2FA
 */
export function useDisableTwoFactor() {
  const queryClient = useQueryClient();
  const t = useTranslations('common.security');

  return useMutation<void, Error, { password: string; code: string }>({
    mutationFn: async ({ password, code }) => {
      await apiClient.post('/2fa/disable', { password, code });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_2FA_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_TRUSTED_DEVICES] });
      toast.success(t('twoFactorDisabled'));
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.disableFailed')
      );
    },
  });
}

/**
 * Hook to regenerate backup codes
 */
export function useRegenerateBackupCodes() {
  const queryClient = useQueryClient();
  const t = useTranslations('common.security');

  return useMutation<string[], Error, { code: string }>({
    mutationFn: async ({ code }) => {
      const response = await apiClient.post('/2fa/backup/regenerate', { code });
      return response.data.data.backupCodes;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_2FA_STATUS] });
      toast.success(t('backupCodesRegenerated'));
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.regenerateFailed')
      );
    },
  });
}

/**
 * Hook to get trusted devices list
 */
export function useTrustedDevices() {
  return useQuery<TrustedDevice[]>({
    queryKey: [QUERY_KEY_TRUSTED_DEVICES],
    queryFn: async () => {
      const response = await apiClient.get('/accounts/trusted-devices');
      return response.data.data || [];
    },
  });
}

/**
 * Hook to revoke a trusted device
 */
export function useRevokeTrustedDevice() {
  const queryClient = useQueryClient();
  const t = useTranslations('common.security');

  return useMutation<void, Error, string>({
    mutationFn: async (deviceId: string) => {
      await apiClient.delete(`/accounts/trusted-devices/${deviceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_TRUSTED_DEVICES] });
      toast.success(t('deviceRevoked'));
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.revokeFailed')
      );
    },
  });
}

/**
 * Hook to revoke all trusted devices
 */
export function useRevokeAllTrustedDevices() {
  const queryClient = useQueryClient();
  const t = useTranslations('common.security');

  return useMutation<void, Error>({
    mutationFn: async () => {
      await apiClient.delete('/accounts/trusted-devices');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY_TRUSTED_DEVICES] });
      toast.success(t('allDevicesRevoked'));
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || t('errors.revokeFailed')
      );
    },
  });
}
