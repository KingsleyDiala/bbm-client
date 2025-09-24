'use client';

import { Button } from '@/components/ui/button';
import { PiArrowLeftBold, PiArrowRightBold } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';

type FormStep = 'content' | 'metadata';

export interface MultiStepDocumentTemplateFooterProps {
  // Navigation
  currentStep: FormStep;
  onClose: () => void;
  onNextStep: () => void;
  onPreviousStep: () => void;

  // Form state
  isSubmitting: boolean;
  isCurrentStepValid: boolean;
  isValid: boolean;
  mode: 'create' | 'edit';
  hasChanges?: boolean; // Track if form has been modified from initial values

  // Draft functionality (create mode only)
  isSubmittingDraft: boolean;
  onSaveAsDraft: () => void;
}

export default function MultiStepDocumentTemplateFooter({
  currentStep,
  onClose,
  onNextStep,
  onPreviousStep,
  isSubmitting,
  isCurrentStepValid,
  isValid,
  mode,
  hasChanges = true, // Default to true for create mode
  isSubmittingDraft,
  onSaveAsDraft,
}: MultiStepDocumentTemplateFooterProps) {
  const { t } = useCommonTranslation();

  return (
    <div className="mt-8 flex justify-between border-t border-gray-200 pt-4">
      <div>
        {currentStep === 'metadata' && (
          <Button
            type="button"
            variant="outline"
            onClick={onPreviousStep}
            disabled={isSubmitting}
            className="flex items-center space-x-2"
          >
            <PiArrowLeftBold className="h-4 w-4" />
            <span>{t('table.documentTemplates.form.multiStep.previous')}</span>
          </Button>
        )}
      </div>

      <div className="flex space-x-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          {t('table.documentTemplates.form.cancel')}
        </Button>

        {currentStep === 'content' ? (
          <Button
            type="button"
            color="primary"
            onClick={onNextStep}
            disabled={!isCurrentStepValid}
            className="flex items-center space-x-2"
          >
            <span>{t('table.documentTemplates.form.multiStep.next')}</span>
            <PiArrowRightBold className="h-4 w-4" />
          </Button>
        ) : (
          <div className="flex space-x-3">
            {mode === 'create' && (
              <Button
                type="button"
                color="secondary"
                onClick={onSaveAsDraft}
                disabled={!isValid || isSubmitting || isSubmittingDraft}
                isLoading={isSubmittingDraft}
              >
                {isSubmittingDraft
                  ? t('table.documentTemplates.form.savingAsDraft')
                  : t('table.documentTemplates.form.saveAsDraftButton')}
              </Button>
            )}
            <Button
              type="submit"
              color="primary"
              disabled={
                !isValid ||
                isSubmittingDraft ||
                (mode === 'edit' && !hasChanges)
              }
              isLoading={isSubmitting}
            >
              {isSubmitting
                ? t(
                    `table.documentTemplates.form.${
                      mode === 'edit' ? 'updating' : 'creating'
                    }`
                  )
                : t(
                    `table.documentTemplates.form.${
                      mode === 'edit' ? 'updateButton' : 'createButton'
                    }`
                  )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
