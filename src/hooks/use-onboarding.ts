'use client';

import { useMemo, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { accountApi } from '@/utils/api-core';

export function useOnboarding() {
  const { account, refreshAuth } = useAuth();

  const shouldShowWizard = useMemo(
    () => !!account && !account.onboarding_completed_at,
    [account]
  );

  const shouldShowChecklist = useMemo(
    () =>
      !!account &&
      !!account.onboarding_completed_at &&
      !account.onboarding_checklist_dismissed_at,
    [account]
  );

  const completeWizardMutation = useMutation({
    mutationFn: async () => {
      const response = await accountApi.patch(
        '/accounts/onboarding/complete-wizard'
      );
      return response.data;
    },
    onSuccess: () => {
      refreshAuth();
    },
  });

  const dismissChecklistMutation = useMutation({
    mutationFn: async () => {
      const response = await accountApi.patch(
        '/accounts/onboarding/dismiss-checklist'
      );
      return response.data;
    },
    onSuccess: () => {
      refreshAuth();
    },
  });

  const completeWizard = useCallback(async () => {
    await completeWizardMutation.mutateAsync();
  }, [completeWizardMutation]);

  const dismissChecklist = useCallback(async () => {
    await dismissChecklistMutation.mutateAsync();
  }, [dismissChecklistMutation]);

  return {
    shouldShowWizard,
    shouldShowChecklist,
    completeWizard,
    dismissChecklist,
    isCompletingWizard: completeWizardMutation.isPending,
    isDismissingChecklist: dismissChecklistMutation.isPending,
  };
}
