'use client';

import { useState, useMemo } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import {
  type DocumentType,
  type CreateDocumentTemplateData,
  type UpdateDocumentTemplateData,
  type TDocumentTemplate,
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
import MultiStepDocumentTemplateFooter from './modal-footer';
import SimpleBar from 'simplebar-react';

interface MultiStepDocumentTemplateFormProps {
  onSubmit: (
    data: CreateDocumentTemplateData | UpdateDocumentTemplateData,
    status?: TDocumentTemplateStatus
  ) => Promise<void>;
  onClose: () => void;
  initialData?: TDocumentTemplate;
  mode?: 'create' | 'edit';
}

type FormStep = 'content' | 'metadata';

export default function MultiStepDocumentTemplateForm({
  onSubmit,
  onClose,
  initialData,
  mode = 'create',
}: MultiStepDocumentTemplateFormProps) {
  const [currentStep, setCurrentStep] = useState<FormStep>('content');
  const [isSubmittingDraft, setIsSubmittingDraft] = useState(false);
  const { t: tCommon } = useCommonTranslation();
  // Cast t to accept any string key for dynamic translation keys
  const t = tCommon as (
    key: string,
    options?: Record<string, unknown>
  ) => string;

  // Create initial values object for change tracking
  const initialValues = useMemo(
    () => ({
      name: initialData?.name || '',
      description: initialData?.description || '',
      template_content: initialData?.template_content || '',
      document_type: initialData?.document_type || '',
      legal_basis: initialData?.legal_basis || '',
      retention_period_days: initialData?.retention_period_days || 3650,
      auto_generate: initialData?.auto_generate || false,
      requires_signature: initialData?.requires_signature || false,
      is_required: initialData?.is_required || false,
      priority:
        (initialData?.priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
      branch_ids: initialData?.branches?.map((branch) => branch.id) || [],
      applicable_classes: initialData?.applicable_classes || [],
      template_variables: initialData?.template_variables,
    }),
    [initialData]
  );

  // Fetch template dependencies from API
  const { data: dependencies } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_TEMPLATE_DEPENDENCIES],
    queryFn: documentTemplatesApi.getDependencies,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const documentTypes = dependencies?.documentTypes || [];

  // Create schema with translated messages
  const createDocumentTemplateSchema =
    createDocumentTemplateSchemaWithTranslations(t);

  const formMethods = useForm<CreateDocumentTemplateForm>({
    resolver: zodResolver(createDocumentTemplateSchema),
    mode: 'all', // Validate on change for step navigation
    defaultValues: initialValues,
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    reset,
    trigger,
    getValues,
    watch,
  } = formMethods;

  // Watch the required fields for the content step
  const watchedContentFields = watch([
    'name',
    'template_content',
    'document_type',
  ]);

  // Watch all form values to detect changes
  const currentValues = watch();

  // Check if form has changes from initial values
  const hasChanges = useMemo(() => {
    if (mode === 'create') return true; // Always allow create

    // Deep compare current values with initial values
    return JSON.stringify(currentValues) !== JSON.stringify(initialValues);
  }, [currentValues, initialValues, mode]);

  // Get only the changed values for API submission
  const getChangedValues = (
    data: CreateDocumentTemplateForm
  ): Partial<CreateDocumentTemplateForm> => {
    if (mode === 'create') {
      // Return all values for create mode
      return data;
    }

    // For edit mode, only return changed fields
    const changes: Partial<CreateDocumentTemplateForm> = {};

    // Compare each field individually
    if (data.name !== initialValues.name) changes.name = data.name;
    if (data.description !== initialValues.description)
      changes.description = data.description;
    if (data.template_content !== initialValues.template_content)
      changes.template_content = data.template_content;
    if (data.document_type !== initialValues.document_type)
      changes.document_type = data.document_type;
    if (data.legal_basis !== initialValues.legal_basis)
      changes.legal_basis = data.legal_basis;
    if (data.retention_period_days !== initialValues.retention_period_days)
      changes.retention_period_days = data.retention_period_days;
    if (data.auto_generate !== initialValues.auto_generate)
      changes.auto_generate = data.auto_generate;
    if (data.requires_signature !== initialValues.requires_signature)
      changes.requires_signature = data.requires_signature;
    if (data.is_required !== initialValues.is_required)
      changes.is_required = data.is_required;
    if (data.priority !== initialValues.priority)
      changes.priority = data.priority;

    // Handle arrays with deep comparison
    if (
      JSON.stringify(data.branch_ids) !==
      JSON.stringify(initialValues.branch_ids)
    ) {
      changes.branch_ids = data.branch_ids;
    }
    if (
      JSON.stringify(data.applicable_classes) !==
      JSON.stringify(initialValues.applicable_classes)
    ) {
      changes.applicable_classes = data.applicable_classes;
    }
    if (
      JSON.stringify(data.template_variables) !==
      JSON.stringify(initialValues.template_variables)
    ) {
      changes.template_variables = data.template_variables;
    }

    return changes;
  };

  // Check if the current step has valid required fields
  const isCurrentStepValid = () => {
    if (currentStep === 'content') {
      const [name, template_content, document_type] = watchedContentFields;
      // Check if required fields are filled and don't have errors
      const hasRequiredFields = !!(name && template_content && document_type);
      const hasNoErrors =
        !errors.name && !errors.template_content && !errors.document_type;
      return hasRequiredFields && hasNoErrors;
    }
    return true;
  };

  const handleFormSubmit = async (
    data: CreateDocumentTemplateForm,
    status: TDocumentTemplateStatus = TDocumentTemplateStatus.ACTIVE
  ) => {
    // Only submit if we're on the metadata step
    if (currentStep !== 'metadata') {
      return;
    }

    try {
      // Get only changed values for edit mode, all values for create mode
      const changedData = getChangedValues(data);

      const submitData:
        | CreateDocumentTemplateData
        | UpdateDocumentTemplateData =
        mode === 'create'
          ? {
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
              template_variables: data.template_variables,
              status,
            }
          : {
              // For edit mode, only include changed fields
              ...(changedData.name && { name: changedData.name }),
              ...(changedData.description !== undefined && {
                description: changedData.description || '',
              }),
              ...(changedData.template_content && {
                template_content: changedData.template_content,
              }),
              ...(changedData.document_type && {
                document_type: changedData.document_type as DocumentType,
              }),
              ...(changedData.legal_basis !== undefined && {
                legal_basis: changedData.legal_basis,
              }),
              ...(changedData.retention_period_days && {
                retention_period_days: changedData.retention_period_days,
              }),
              ...(changedData.auto_generate !== undefined && {
                auto_generate: changedData.auto_generate,
              }),
              ...(changedData.requires_signature !== undefined && {
                requires_signature: changedData.requires_signature,
              }),
              ...(changedData.is_required !== undefined && {
                is_required: changedData.is_required,
              }),
              ...(changedData.priority && { priority: changedData.priority }),
              ...(changedData.branch_ids && {
                branch_ids: changedData.branch_ids,
              }),
              ...(changedData.applicable_classes && {
                applicable_classes: changedData.applicable_classes,
              }),
              ...(changedData.template_variables && {
                template_variables: changedData.template_variables,
              }),
              // Only include status if it's actually being changed (system-managed field)
            };

      await onSubmit(submitData, status);
      reset();
      onClose();
    } catch (error) {
      console.error(
        `Error ${mode === 'edit' ? 'updating' : 'creating'} document template:`,
        error
      );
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
          className="space-y-0"
        >
          <SimpleBar className="max-h-[70vh]">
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
          </SimpleBar>

          {/* Navigation Buttons */}
          <MultiStepDocumentTemplateFooter
            currentStep={currentStep}
            onClose={onClose}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
            isSubmitting={isSubmitting}
            isCurrentStepValid={isCurrentStepValid()}
            isValid={isValid}
            mode={mode}
            hasChanges={hasChanges}
            isSubmittingDraft={isSubmittingDraft}
            onSaveAsDraft={handleSaveAsDraft}
          />
        </form>
      </div>
    </FormProvider>
  );
}
