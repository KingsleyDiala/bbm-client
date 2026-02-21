'use client';

import React, { useState, useCallback } from 'react';
import cn from '@/utils/class-names';
import { PiCheckBold } from 'react-icons/pi';
import { useAuth } from '@/hooks/use-auth';
import WizardStepWelcome from './wizard-step-welcome';
import WizardStepFeatures from './wizard-step-features';
import WizardStepGetStarted from './wizard-step-get-started';

type WizardStep = 'welcome' | 'features' | 'getStarted';

const STEPS: { key: WizardStep; labelKey: string }[] = [
  { key: 'welcome', labelKey: 'welcome' },
  { key: 'features', labelKey: 'features' },
  { key: 'getStarted', labelKey: 'getStarted' },
];

interface WelcomeWizardProps {
  onComplete: () => void;
}

export default function WelcomeWizard({ onComplete }: WelcomeWizardProps) {
  const [step, setStep] = useState<WizardStep>('welcome');
  const { user, entity } = useAuth();

  const currentStepIndex = STEPS.findIndex((s) => s.key === step);

  const goToNext = useCallback(() => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setStep(STEPS[nextIndex].key);
    }
  }, [currentStepIndex]);

  const userName = user?.account.first_name || user?.email || '';

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <StepIndicator currentStepIndex={currentStepIndex} />

      {/* Step content */}
      {step === 'welcome' && (
        <WizardStepWelcome name={userName} onNext={goToNext} />
      )}
      {step === 'features' && (
        <WizardStepFeatures
          isInstructor={entity.isInstructor}
          onNext={goToNext}
        />
      )}
      {step === 'getStarted' && (
        <WizardStepGetStarted onComplete={onComplete} />
      )}
    </div>
  );
}

function StepIndicator({ currentStepIndex }: { currentStepIndex: number }) {
  return (
    <div className="flex items-center justify-center gap-2 pt-1">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.key}>
          <div
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors',
              i <= currentStepIndex
                ? 'bg-primary text-gray-0'
                : 'bg-gray-200 text-gray-500'
            )}
          >
            {i < currentStepIndex ? (
              <PiCheckBold className="h-3.5 w-3.5" />
            ) : (
              i + 1
            )}
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={cn(
                'h-0.5 w-8 transition-colors',
                i < currentStepIndex ? 'bg-primary' : 'bg-gray-200'
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
