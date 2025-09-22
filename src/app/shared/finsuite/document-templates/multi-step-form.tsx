'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from 'react-query';
import { Button } from '@/components/ui/button';
import { PiArrowLeftBold, PiArrowRightBold } from 'react-icons/pi';
import {
  type DocumentType,
  type CreateDocumentTemplateData,
  TDocumentTemplateStatus,
} from '@/types/document-templates';
import { documentTemplatesApi } from '@/data/api/fs-manager/finSuite/document-templates-api';
import { QUERY_KEYS } from '@/config/query-config';
import { useCommonTranslation } from '@/hooks/use-translation';
import cn from '@/utils/class-names';
import {
  createDocumentTemplateSchemaWithTranslations,
  type CreateDocumentTemplateForm,
} from './schema';

// Import step components
import ContentStep from './steps/content-step';
import MetadataStep from './steps/metadata-step';

interface MultiStepDocumentTemplateFormProps {
  onSubmit: (
    data: CreateDocumentTemplateData,
    status?: TDocumentTemplateStatus
  ) => Promise<void>;
  onClose: () => void;
}

type FormStep = 'content' | 'metadata';

export default function MultiStepDocumentTemplateForm({
  onSubmit,
  onClose,
}: MultiStepDocumentTemplateFormProps) {
  const [currentStep, setCurrentStep] = useState<FormStep>('content');
  const [isSubmittingDraft, setIsSubmittingDraft] = useState(false);
  const { t } = useCommonTranslation();

  // Fetch template dependencies from API
  const { data: dependencies } = useQuery(
    QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES,
    documentTemplatesApi.getDependencies,
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  const documentTypes = dependencies?.documentTypes || [];

  // Create schema with translated messages
  const createDocumentTemplateSchema =
    createDocumentTemplateSchemaWithTranslations(t);

  const formMethods = useForm<CreateDocumentTemplateForm>({
    resolver: zodResolver(createDocumentTemplateSchema),
    mode: 'onChange', // Validate on change for step navigation
    defaultValues: {
      name: '',
      description: '',
      template_content: '',
      document_type: '',
      legal_basis: '',
      retention_period_days: 3650, // Default 10 years as per backend
      auto_generate: false,
      requires_signature: false,
      is_required: false,
      priority: 'MEDIUM' as const,
      branch_ids: [],
      applicable_classes: [],
    },
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    trigger,
    getValues,
  } = formMethods;

  const handleFormSubmit = async (
    data: CreateDocumentTemplateForm,
    status: TDocumentTemplateStatus = TDocumentTemplateStatus.ACTIVE
  ) => {
    // Only submit if we're on the metadata step
    if (currentStep !== 'metadata') {
      return;
    }

    try {
      const submitData: CreateDocumentTemplateData = {
        name: data.name,
        description: data.description || '',
        template_content: data.template_content,
        document_type: data.document_type as DocumentType,
        legal_basis: data.legal_basis,
        retention_period_days: data.retention_period_days,
        auto_generate: data.auto_generate,
        requires_signature: data.requires_signature,
        is_required: data.is_required,
        priority: data.priority,
        branch_ids: data.branch_ids,
        applicable_classes: data.applicable_classes,
        template_variables: {}, // Start with empty template variables
        status,
      };

      await onSubmit(submitData, status);
      reset();
      onClose();
    } catch (error) {
      console.error('Error creating document template:', error);
    }
  };

  // Handle draft template creation
  const handleSaveAsDraft = async () => {
    setIsSubmittingDraft(true);
    try {
      const data = getValues();
      await handleFormSubmit(data, TDocumentTemplateStatus.DRAFT);
    } catch (error) {
      console.error('Error saving as draft:', error);
    } finally {
      setIsSubmittingDraft(false);
    }
  };

  // Handle form submission for active template (default behavior)
  const handleActiveSubmit = async (data: CreateDocumentTemplateForm) => {
    await handleFormSubmit(data, TDocumentTemplateStatus.ACTIVE);
  };

  const handleNextStep = async (e?: React.MouseEvent) => {
    // Prevent form submission
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Validate current step fields before proceeding
    const fieldsToValidate =
      currentStep === 'content'
        ? ['name', 'template_content', 'document_type']
        : [];

    const isCurrentStepValid = await trigger(fieldsToValidate as any);

    if (isCurrentStepValid) {
      setCurrentStep('metadata');
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep('content');
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 'content':
        return t(
          'table.documentTemplates.form.multiStep.contentStepDescription'
        );
      case 'metadata':
        return t(
          'table.documentTemplates.form.multiStep.metadataStepDescription'
        );
      default:
        return '';
    }
  };

  return (
    <FormProvider {...formMethods}>
      <div className="m-auto w-full">
        {/* Header with Simple Step Navigation */}
        <p className="mt-3 text-sm text-gray-600">{getStepDescription()}</p>
        <div className="mb-6 border-b border-gray-200 py-5">
          {/* Simple Step Indicator */}
          <div className="flex items-center space-x-4">
            <div
              className={cn(
                'flex items-center space-x-2 rounded-md px-3 py-1 text-sm',
                currentStep === 'content'
                  ? 'bg-primary/10 text-primary/70'
                  : 'bg-gray-100 text-gray-500'
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium',
                  currentStep === 'content'
                    ? 'bg-primary/50 text-white'
                    : 'bg-gray-300 text-gray-600'
                )}
              >
                1
              </span>
              <span>
                {t('table.documentTemplates.form.multiStep.contentStepTitle')}
              </span>
            </div>

            <div className="h-px flex-1 bg-gray-300" />

            <div
              className={cn(
                'flex items-center space-x-2 rounded-md px-3 py-1 text-sm',
                currentStep === 'metadata'
                  ? 'bg-primary/10 text-primary/70'
                  : 'bg-gray-100 text-gray-500'
              )}
            >
              <span
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium',
                  currentStep === 'metadata'
                    ? 'bg-primary/50 text-white'
                    : 'bg-gray-300 text-gray-600'
                )}
              >
                2
              </span>
              <span>
                {t('table.documentTemplates.form.multiStep.metadataStepTitle')}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (currentStep === 'metadata') {
              handleSubmit(handleActiveSubmit)(e);
            }
          }}
          className="space-y-6"
        >
          <div className="max-h-[60vh] overflow-y-auto pr-2">
            {currentStep === 'content' && (
              <ContentStep
                control={control}
                errors={errors}
                documentTypes={documentTypes}
                t={t}
              />
            )}

            {currentStep === 'metadata' && (
              <MetadataStep
                dependencies={
                  dependencies || {
                    branches: [],
                    classes: [],
                    documentTypes: [],
                    documentPriorities: [],
                    documentStatuses: [],
                  }
                }
              />
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between border-t border-gray-200 pt-4">
            <div>
              {currentStep === 'metadata' && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePreviousStep}
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  <PiArrowLeftBold className="h-4 w-4" />
                  <span>
                    {t('table.documentTemplates.form.multiStep.previous')}
                  </span>
                </Button>
              )}
            </div>

            <div className="flex space-x-3 pb-3">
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
                  onClick={handleNextStep}
                  className="flex items-center space-x-2"
                >
                  <span>
                    {t('table.documentTemplates.form.multiStep.next')}
                  </span>
                  <PiArrowRightBold className="h-4 w-4" />
                </Button>
              ) : (
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    color="secondary"
                    onClick={handleSaveAsDraft}
                    disabled={!isValid || isSubmitting || isSubmittingDraft}
                    isLoading={isSubmittingDraft}
                  >
                    {isSubmittingDraft
                      ? t('table.documentTemplates.form.savingAsDraft')
                      : t('table.documentTemplates.form.saveAsDraftButton')}
                  </Button>
                  <Button
                    type="submit"
                    color="primary"
                    disabled={!isValid || isSubmittingDraft}
                    isLoading={isSubmitting}
                  >
                    {isSubmitting
                      ? t('table.documentTemplates.form.creating')
                      : t('table.documentTemplates.form.createButton')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </FormProvider>
  );
}
