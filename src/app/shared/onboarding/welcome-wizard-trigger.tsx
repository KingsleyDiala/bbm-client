'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useOnboarding } from '@/hooks/use-onboarding';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import WelcomeWizard from './welcome-wizard';

export default function WelcomeWizardTrigger() {
  const { shouldShowWizard, completeWizard } = useOnboarding();
  const { openModal, closeModal } = useStackedModal();
  const hasTriggeredRef = useRef(false);

  const handleComplete = useCallback(async () => {
    await completeWizard();
    closeModal();
  }, [completeWizard, closeModal]);

  useEffect(() => {
    if (shouldShowWizard && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      // Small delay to let the dashboard render first
      const timer = setTimeout(() => {
        openModal(<WelcomeWizard onComplete={handleComplete} />, {
          size: 'xl',
          isDismissible: false,
          hideCloseButton: true,
          placement: 'center',
          backdrop: 'blur',
          shouldBlockScroll: true,
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [shouldShowWizard, openModal, handleComplete]);

  return null;
}
