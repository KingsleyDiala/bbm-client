'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { useCompanySettings } from '@/hooks/api/use-company-settings';
import { companySettingsData } from '@/data/api/helper/fahrschule/company-settings';
import { QUERY_KEYS } from '@/config/query-config';
import { useAuth } from '@/hooks/use-auth';
import { Loader } from '@/components/ui/loader';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import {
  PiShieldCheckBold,
  PiWarningBold,
  PiCheckCircleBold,
} from 'react-icons/pi';

type EnforcementPolicy = 'OPTIONAL' | 'REQUIRED_ALL';

export default function SecurityEnforcementView() {
  const t = useTranslations('common.adminSecurity');
  const tCommon = useTranslations('common');
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  const { data: settings, isLoading } = useCompanySettings();
  const [selectedPolicy, setSelectedPolicy] = useState<EnforcementPolicy>('OPTIONAL');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (settings?.two_factor_enforcement) {
      setSelectedPolicy(settings.two_factor_enforcement as EnforcementPolicy);
    }
  }, [settings?.two_factor_enforcement]);

  const updateMutation = useMutation({
    mutationFn: (policy: EnforcementPolicy) =>
      companySettingsData.update({ two_factor_enforcement: policy }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COMPANY_SETTINGS] });
      setHasChanges(false);
      toast.success(response.data?.message || t('enforcement.saved'));
    },
    onError: (error: any) => {
      showError(
        error?.response?.data?.message ||
        error?.message ||
        t('enforcement.saveFailed')
      );
    },
  });

  const handlePolicyChange = (policy: EnforcementPolicy) => {
    setSelectedPolicy(policy);
    const currentPolicy = settings?.two_factor_enforcement || 'OPTIONAL';
    setHasChanges(policy !== currentPolicy);
  };

  const handleSave = () => {
    updateMutation.mutate(selectedPolicy);
  };

  if (!can.manageSystem()) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Text className="text-gray-500">{tCommon('permissions.accessDenied')}</Text>
      </div>
    );
  }

  const policies: {
    key: EnforcementPolicy;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'OPTIONAL',
      label: t('enforcement.optional'),
      description: t('enforcement.optionalDescription'),
      icon: <PiCheckCircleBold className="h-5 w-5" />,
    },
    {
      key: 'REQUIRED_ALL',
      label: t('enforcement.requiredAll'),
      description: t('enforcement.requiredAllDescription'),
      icon: <PiShieldCheckBold className="h-5 w-5" />,
    },
  ];

  return (
    <div className="mx-auto max-w-2xl">
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Section header */}
            <div>
              <div className="flex items-center gap-2">
                <PiShieldCheckBold className="h-5 w-5 text-primary" />
                <Title as="h4" className="text-lg font-semibold">
                  {t('enforcement.title')}
                </Title>
              </div>
              <Text className="mt-1 text-sm text-gray-500">
                {t('enforcement.description')}
              </Text>
            </div>

            {/* Policy options */}
            <div className="space-y-3">
              {policies.map((policy) => (
                <button
                  key={policy.key}
                  type="button"
                  onClick={() => handlePolicyChange(policy.key)}
                  className={cn(
                    'flex w-full items-start gap-4 rounded-lg border-2 p-4 text-left transition-all',
                    selectedPolicy === policy.key
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all',
                      selectedPolicy === policy.key
                        ? 'border-primary bg-primary'
                        : 'border-gray-300'
                    )}
                  >
                    {selectedPolicy === policy.key && (
                      <div className="h-2 w-2 rounded-full bg-gray-0" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'text-sm',
                          selectedPolicy === policy.key
                            ? 'text-primary'
                            : 'text-gray-500'
                        )}
                      >
                        {policy.icon}
                      </span>
                      <Text className="font-medium text-gray-900">
                        {policy.label}
                      </Text>
                    </div>
                    <Text className="mt-1 text-sm text-gray-500">
                      {policy.description}
                    </Text>
                  </div>
                </button>
              ))}
            </div>

            {/* Warning when switching to REQUIRED_ALL */}
            {selectedPolicy === 'REQUIRED_ALL' && hasChanges && (
              <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <PiWarningBold className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <Text className="text-sm text-amber-700">
                  {t('enforcement.warning')}
                </Text>
              </div>
            )}

            {/* Save button */}
            {hasChanges && (
              <div className="flex justify-end border-t border-gray-200 pt-4">
                <Button
                  onClick={handleSave}
                  isLoading={updateMutation.isPending}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending
                    ? t('enforcement.saving')
                    : t('enforcement.save')}
                </Button>
              </div>
            )}
          </div>
        )}
    </div>
  );
}
