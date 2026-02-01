'use client';

import { useAtom, useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import cn from '@/utils/class-names';
import { Button } from 'rizzui';
import { PiCaretLeft, PiCaretRight, PiCheck } from 'react-icons/pi';

import {
  paymentWizardAtom,
  PaymentWizardStep,
  currentStepAtom,
  stepValidationAtom,
  nextStepAtom,
  prevStepAtom,
  resetWizardAtom,
  hasCashPaymentAtom,
  goToStepAtom,
} from './store';

import SelectPayerStep from './steps/select-payer';
import SelectInvoicesStep from './steps/select-invoices';
import PaymentDetailsStep from './steps/payment-details';
import CalculationHelperStep from './steps/calculation-helper';
import ConfirmationStep from './steps/confirmation';

// Step configuration
const STEPS = [
  { step: PaymentWizardStep.SELECT_PAYER, key: 'selectPayer' },
  { step: PaymentWizardStep.SELECT_INVOICES, key: 'selectInvoices' },
  { step: PaymentWizardStep.PAYMENT_DETAILS, key: 'paymentDetails' },
  { step: PaymentWizardStep.CALCULATION_HELPER, key: 'calculationHelper' },
  { step: PaymentWizardStep.CONFIRMATION, key: 'confirmation' },
];

// Map steps to components
const STEP_COMPONENTS: Record<PaymentWizardStep, React.ComponentType> = {
  [PaymentWizardStep.SELECT_PAYER]: SelectPayerStep,
  [PaymentWizardStep.SELECT_INVOICES]: SelectInvoicesStep,
  [PaymentWizardStep.PAYMENT_DETAILS]: PaymentDetailsStep,
  [PaymentWizardStep.CALCULATION_HELPER]: CalculationHelperStep,
  [PaymentWizardStep.CONFIRMATION]: ConfirmationStep,
};

export default function PaymentCollectionWizard() {
  const t = useTranslations('paymentCollection');
  const [state] = useAtom(paymentWizardAtom);
  const currentStep = useAtomValue(currentStepAtom);
  const validation = useAtomValue(stepValidationAtom);
  const hasCash = useAtomValue(hasCashPaymentAtom);
  const [, goNext] = useAtom(nextStepAtom);
  const [, goPrev] = useAtom(prevStepAtom);
  const [, goToStep] = useAtom(goToStepAtom);
  const [, resetWizard] = useAtom(resetWizardAtom);

  // Reset wizard on unmount
  useEffect(() => {
    return () => {
      resetWizard();
    };
  }, [resetWizard]);

  // Get visible steps (hide calculation helper if no cash payment)
  const visibleSteps = STEPS.filter(
    (s) => s.step !== PaymentWizardStep.CALCULATION_HELPER || hasCash
  );

  // Get current step index in visible steps
  const currentStepIndex = visibleSteps.findIndex(
    (s) => s.step === currentStep
  );

  // Check if current step is valid
  const isCurrentStepValid = validation[currentStep];

  // Check if this is the final step
  const isFinalStep = currentStep === PaymentWizardStep.CONFIRMATION;

  // Check if payment was successful
  const isComplete = state.processResult !== null;

  // Render step component
  const StepComponent = STEP_COMPONENTS[currentStep];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="mt-1 text-gray-500">{t('description')}</p>
      </div>

      {/* Step Indicator */}
      {!isComplete && (
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {visibleSteps.map((stepInfo, index) => {
              const isActive = stepInfo.step === currentStep;
              const isCompleted = state.completedSteps.includes(stepInfo.step);
              const stepNumber = index + 1;
              // Can only click to go back (to completed steps or earlier steps)
              const canNavigateTo =
                index < currentStepIndex && !state.isProcessing;

              const handleStepClick = () => {
                if (canNavigateTo) {
                  goToStep(stepInfo.step);
                }
              };

              return (
                <div key={stepInfo.step} className="flex flex-1 items-center">
                  {/* Step Circle */}
                  <div
                    className={cn(
                      'flex flex-col items-center',
                      canNavigateTo && 'cursor-pointer'
                    )}
                    onClick={handleStepClick}
                    role={canNavigateTo ? 'button' : undefined}
                    tabIndex={canNavigateTo ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (
                        canNavigateTo &&
                        (e.key === 'Enter' || e.key === ' ')
                      ) {
                        e.preventDefault();
                        handleStepClick();
                      }
                    }}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-all',
                        isActive && 'border-primary bg-primary text-gray-0',
                        isCompleted &&
                          !isActive &&
                          'border-green-500 bg-green-500 text-gray-0',
                        !isActive &&
                          !isCompleted &&
                          'border-gray-300 bg-gray-0 text-gray-500',
                        canNavigateTo && 'hover:scale-110 hover:shadow-md'
                      )}
                    >
                      {isCompleted && !isActive ? (
                        <PiCheck className="h-5 w-5" />
                      ) : (
                        stepNumber
                      )}
                    </div>
                    <span
                      className={cn(
                        'mt-2 text-xs font-medium',
                        isActive && 'text-primary',
                        !isActive && 'text-gray-500',
                        canNavigateTo && 'hover:text-primary'
                      )}
                    >
                      {t(`steps.${stepInfo.key}`)}
                    </span>
                  </div>

                  {/* Connector Line */}
                  {index < visibleSteps.length - 1 && (
                    <div
                      className={cn(
                        'mx-2 h-0.5 flex-1',
                        index < currentStepIndex
                          ? 'bg-green-500'
                          : 'bg-gray-200'
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step Content */}
      <div className="rounded-lg border border-gray-200 bg-gray-0 p-6 shadow-sm">
        <StepComponent />
      </div>

      {/* Navigation Buttons */}
      {!isComplete && (
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => goPrev()}
            disabled={
              currentStep === PaymentWizardStep.SELECT_PAYER ||
              state.isProcessing
            }
            className="gap-2"
          >
            <PiCaretLeft className="h-4 w-4" />
            {t('navigation.back')}
          </Button>

          {!isFinalStep && (
            <Button
              onClick={() => goNext()}
              disabled={!isCurrentStepValid || state.isProcessing}
              className="gap-2"
            >
              {t('navigation.next')}
              <PiCaretRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
