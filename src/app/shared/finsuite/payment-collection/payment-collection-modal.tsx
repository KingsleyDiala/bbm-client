'use client';

import { useEffect, useRef } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { Button, Loader } from 'rizzui';
import { LiaTimesSolid } from 'react-icons/lia';
import { PiCaretLeft, PiCaretRight, PiCheckCircle } from 'react-icons/pi';
import SimpleBar from 'simplebar-react';
import cn from '@/utils/class-names';
import { TStudent } from 'store/fs-manager/types';
import { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';
import { usePayerInfo } from '@/hooks/api/use-payment-collection';
import { parseBlockedTransactionError } from '@/hooks/use-blocked-transaction';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import BlockedTransactionContent from '@/app/shared/finsuite/reconciliation/blocked-transaction-content';

import {
  PaymentWizardStep,
  paymentWizardAtom,
  currentStepAtom,
  stepValidationAtom,
  hasCashPaymentAtom,
  initializeWithPayerAtom,
  resetWizardAtom,
  nextStepAtom,
  prevStepAtom,
  goToStepAtom,
  effectiveCreditToApplyAtom,
  setProcessingAtom,
  setProcessResultAtom,
} from './store';
import { useProcessPayment } from '@/hooks/api/use-payment-collection';

import SelectInvoicesStep from './steps/select-invoices';
import PaymentDetailsStep from './steps/payment-details';
import CalculationHelperStep from './steps/calculation-helper';
import ConfirmationStep from './steps/confirmation';

interface PaymentCollectionModalProps {
  /** Student for student payments */
  student?: TStudent;
  /** Benefactor for benefactor payments */
  benefactor?: TBenefactor;
  /** Close modal callback */
  closeModal: () => void;
}

/**
 * Payment Collection Modal
 *
 * Opens the payment collection wizard from student or benefactor detail pages.
 * Pre-initializes with the payer info and skips Step 1 (Select Payer).
 */
export default function PaymentCollectionModal({
  student,
  benefactor,
  closeModal,
}: PaymentCollectionModalProps) {
  const t = useTranslations('paymentCollection');
  const state = useAtomValue(paymentWizardAtom);
  const currentStep = useAtomValue(currentStepAtom);
  const stepValidation = useAtomValue(stepValidationAtom);
  const hasCash = useAtomValue(hasCashPaymentAtom);

  const effectiveCredit = useAtomValue(effectiveCreditToApplyAtom);

  // Use useSetAtom for write-only atoms to avoid reference changes causing re-renders
  const initializeWithPayer = useSetAtom(initializeWithPayerAtom);
  const resetWizard = useSetAtom(resetWizardAtom);
  const goNext = useSetAtom(nextStepAtom);
  const goPrev = useSetAtom(prevStepAtom);
  const goToStep = useSetAtom(goToStepAtom);
  const setProcessing = useSetAtom(setProcessingAtom);
  const setProcessResult = useSetAtom(setProcessResultAtom);

  // Payment processing hook
  const processPayment = useProcessPayment();

  // Stacked modal for blocked transaction errors
  const { openModal, closeModal: closeStackedModal } = useStackedModal();

  // Ref to track if we've already initialized to prevent re-runs
  const hasInitializedRef = useRef(false);

  // Determine payer type and ID
  const payerType = student ? 'student' : 'benefactor';
  const payerId = student?.id || benefactor?.id || '';

  // Fetch payer info
  const {
    data: payerInfo,
    isLoading: isLoadingPayerInfo,
    error: payerInfoError,
  } = usePayerInfo(payerType, payerId);

  // Initialize wizard when payer info is loaded (only once)
  useEffect(() => {
    if (payerInfo && payerId && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      initializeWithPayer({
        payerType,
        payerId,
        payerInfo,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payerInfo, payerType, payerId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      hasInitializedRef.current = false;
      resetWizard();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get the step component for current step (starting from step 2)
  const getStepComponent = () => {
    switch (currentStep) {
      case PaymentWizardStep.SELECT_INVOICES:
        return <SelectInvoicesStep />;
      case PaymentWizardStep.PAYMENT_DETAILS:
        return <PaymentDetailsStep />;
      case PaymentWizardStep.CALCULATION_HELPER:
        return <CalculationHelperStep />;
      case PaymentWizardStep.CONFIRMATION:
        return <ConfirmationStep />;
      default:
        return <SelectInvoicesStep />;
    }
  };

  // Steps to display (exclude Step 1 since payer is pre-selected)
  const steps = [
    {
      step: PaymentWizardStep.SELECT_INVOICES,
      label: t('steps.selectInvoices'),
    },
    {
      step: PaymentWizardStep.PAYMENT_DETAILS,
      label: t('steps.paymentDetails'),
    },
    ...(hasCash
      ? [
          {
            step: PaymentWizardStep.CALCULATION_HELPER,
            label: t('steps.calculationHelper'),
          },
        ]
      : []),
    { step: PaymentWizardStep.CONFIRMATION, label: t('steps.confirmation') },
  ];

  // Navigation handlers
  const canGoBack = currentStep > PaymentWizardStep.SELECT_INVOICES;
  const canGoNext =
    stepValidation[currentStep] && currentStep < PaymentWizardStep.CONFIRMATION;
  const isLastStep = currentStep === PaymentWizardStep.CONFIRMATION;

  // Close handler (also resets wizard)
  const handleClose = () => {
    resetWizard();
    closeModal();
  };

  // Confirm payment handler
  const handleConfirm = async () => {
    if (!state.payerType || !state.payerId) return;

    setProcessing(true);

    try {
      const result = await processPayment.mutateAsync({
        payerType: state.payerType,
        payerId: state.payerId,
        invoiceIds: state.selectedInvoiceIds,
        isAdvancePayment: state.isAdvancePayment,
        advancePaymentAmount: state.advancePaymentAmount,
        applyCredit: state.applyCredit,
        creditToApply: effectiveCredit,
        paymentMethods: state.paymentMethods,
        calculationData: state.calculationData || undefined,
        notes: state.notes || undefined,
        generateReceipt: true,
        emailReceipt: true,
        couponCode: state.appliedCoupon?.code || undefined,
        couponDiscountAmount: state.appliedCoupon?.discountAmount || undefined,
      });

      setProcessResult({
        paymentId: result.data.paymentRecord.id,
        paymentNumber: result.data.paymentRecord.paymentNumber,
        receiptNumber: result.data.receipt?.receiptNumber,
      });
    } catch (error) {
      // Check if this is a blocked transaction error (reconciliation mismatch)
      const blockedError = parseBlockedTransactionError(error);
      if (blockedError) {
        // Show the blocked transaction modal stacked on top of the payment modal
        openModal(
          <BlockedTransactionContent
            error={blockedError}
            onClose={closeStackedModal}
            onRetry={() => {
              closeStackedModal();
              handleConfirm();
            }}
          />,
          { size: 'lg' }
        );
        return;
      }
      // Other errors are handled by the mutation hook (toast)
    } finally {
      setProcessing(false);
    }
  };

  // Check if confirmation step is valid
  const canSubmit = stepValidation[PaymentWizardStep.CONFIRMATION];

  // Loading state
  if (isLoadingPayerInfo) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <Loader size="lg" />
        <p className="text-gray-600">{t('messages.loadingPayer')}</p>
      </div>
    );
  }

  // Error state
  if (payerInfoError || !payerInfo) {
    return (
      <div className="flex min-h-[400px] w-full flex-col items-center justify-center gap-4 rounded-2xl p-6 text-center">
        <p className="text-red-600">{t('messages.loadError')}</p>
        <Button variant="outline" onClick={handleClose}>
          {t('buttons.close')}
        </Button>
      </div>
    );
  }

  // Success state - show success view without footer
  if (state.processResult) {
    return (
      <div className="flex w-full flex-col items-center p-6">
        <div className="w-full max-w-sm">
          <ConfirmationStep />
        </div>
      </div>
    );
  }

  // Get payer display name
  const payerName = student
    ? `${student.first_name} ${student.last_name}`
    : benefactor?.name || '';

  return (
    <div className="flex h-fit min-h-[500px] w-full flex-col rounded-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{t('title')}</h2>
          <p className="text-sm text-gray-500">
            {payerName} •{' '}
            {payerType === 'student'
              ? t('payer.student')
              : t('payer.benefactor')}
          </p>
        </div>
        <Button
          variant="text"
          onClick={handleClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <LiaTimesSolid className="h-5 w-5" />
        </Button>
      </div>

      {/* Step Indicator */}
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-center gap-2">
          {steps.map((s, index) => {
            const isActive = s.step === currentStep;
            const isCompleted = state.completedSteps.includes(s.step);
            const stepNumber = index + 1;
            // Allow clicking on completed steps that are before current step (go back only)
            const canNavigateTo = isCompleted && s.step < currentStep;

            const handleStepClick = () => {
              if (canNavigateTo && !state.isProcessing) {
                goToStep(s.step);
              }
            };

            return (
              <div key={s.step} className="flex items-center">
                {index > 0 && (
                  <div
                    className={cn(
                      'mx-2 h-0.5 w-8',
                      isCompleted || isActive ? 'bg-primary' : 'bg-gray-200'
                    )}
                  />
                )}
                <div className="flex flex-col items-center">
                  <div
                    onClick={handleStepClick}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all',
                      isActive
                        ? 'bg-primary text-gray-0 dark:text-gray-800'
                        : isCompleted
                        ? 'bg-primary/20 text-primary'
                        : 'bg-gray-100 text-gray-500',
                      canNavigateTo &&
                        'cursor-pointer hover:bg-primary/30 hover:ring-2 hover:ring-primary/50'
                    )}
                  >
                    {stepNumber}
                  </div>
                  <span
                    onClick={handleStepClick}
                    className={cn(
                      'mt-1 text-xs',
                      isActive ? 'font-medium text-primary' : 'text-gray-500',
                      canNavigateTo && 'cursor-pointer hover:text-primary'
                    )}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <SimpleBar className="max-h-[60vh] flex-1">
        <div className="px-8 py-6">{getStepComponent()}</div>
      </SimpleBar>

      {/* Footer Navigation - Fixed at bottom */}
      <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
        <Button
          variant="outline"
          onClick={() => goPrev()}
          disabled={!canGoBack || state.isProcessing}
          className="flex items-center gap-2"
        >
          <PiCaretLeft className="h-4 w-4" />
          {t('buttons.back')}
        </Button>
        {isLastStep ? (
          <Button
            variant="solid"
            color="primary"
            onClick={handleConfirm}
            disabled={!canSubmit || state.isProcessing}
            className="flex items-center gap-2"
          >
            {state.isProcessing ? (
              <>
                <Loader size="sm" />
                {t('confirmation.processing')}
              </>
            ) : (
              <>
                <PiCheckCircle className="h-5 w-5" />
                {t('confirmation.confirmPayment')}
              </>
            )}
          </Button>
        ) : (
          <Button
            variant="solid"
            color="primary"
            onClick={() => goNext()}
            disabled={!canGoNext}
            className="flex items-center gap-2"
          >
            {t('buttons.next')}
            <PiCaretRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
