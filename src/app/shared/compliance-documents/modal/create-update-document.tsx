'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Controller,
  SubmitHandler,
  FieldNamesMarkedBoolean,
} from 'react-hook-form';
import { Title, Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  ComplianceDocumentCreateInput,
  createComplianceDocumentSchema,
} from '@/utils/validators/compliance-document-schema';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import {
  TComplianceDocument,
  COMPLIANCE_DOCUMENT_TYPES,
  DOCUMENT_TYPE_LABELS,
  documentTypeExpires,
  ComplianceDocumentType,
} from '@/types/compliance-documents';
import complianceDocumentsApi from '@/data/api/fs-manager/compliance-documents-api';
import Select from '@/components/ui/select-dropdown';
import { DatePicker } from '@/components/ui/datepicker';
import { Input } from '@/components/ui/input';
import {
  SingleFileUpload,
  FilePreviewModal,
} from '@/components/compliance-documents';
import { useTranslations, useLocale } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import { format } from 'date-fns';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { PiCheckCircle } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface CreateUpdateComplianceDocumentProps {
  studentId: string;
  document?: TComplianceDocument;
  onClose?: VoidFunction;
  onSuccess?: (doc: TComplianceDocument) => void;
}

export default function CreateUpdateComplianceDocument({
  studentId,
  document,
  onClose,
  onSuccess,
}: CreateUpdateComplianceDocumentProps) {
  const [reset] = useState({});
  const t = useTranslations('compliance');
  const tForms = useTranslations('forms');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { openModal: openStackedModal, closeModal: closeStackedModal } =
    useStackedModal();
  const { showError } = useFeedbackModal();

  const isEdit = !!document;

  // Fetch existing documents for this student to filter out already-uploaded types
  const existingDocsQuery = useQuery({
    queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, studentId],
    queryFn: () => complianceDocumentsApi.getAll(studentId),
    enabled: !isEdit && !!studentId, // Only fetch when creating, not editing
    staleTime: 30000, // Use cached data for 30 seconds
  });

  // Get document types that have already been uploaded
  const uploadedDocumentTypes = useMemo(() => {
    const docs = existingDocsQuery.data?.data?.data || [];
    return docs.map((doc) => doc.document_type as ComplianceDocumentType);
  }, [existingDocsQuery.data]);

  // Check if all document types have been uploaded
  const allDocumentsUploaded = useMemo(() => {
    if (isEdit) return false;
    return COMPLIANCE_DOCUMENT_TYPES.every((type) =>
      uploadedDocumentTypes.includes(type)
    );
  }, [uploadedDocumentTypes, isEdit]);

  // Get first available document type for default value
  const firstAvailableType = useMemo(() => {
    if (isEdit) return document?.document_type ?? 'FIRST_AID';
    const availableType = COMPLIANCE_DOCUMENT_TYPES.find(
      (type) => !uploadedDocumentTypes.includes(type)
    );
    return availableType ?? 'FIRST_AID';
  }, [isEdit, uploadedDocumentTypes, document?.document_type]);

  // Ref to track if form was successfully submitted (to prevent file deletion on unmount)
  const wasSubmittedRef = useRef(false);

  // Ref to store current dirty fields for the submit handler
  const dirtyFieldsRef = useRef<
    FieldNamesMarkedBoolean<ComplianceDocumentCreateInput>
  >({});

  // File preview handler
  const handleFilePreview = useCallback(
    (file: TFile) => {
      openStackedModal(
        <FilePreviewModal file={file} onClose={closeStackedModal} />,
        {
          className: 'max-w-[1200px]',
        }
      );
    },
    [openStackedModal, closeStackedModal]
  );

  const defaultValues: ComplianceDocumentCreateInput = {
    document_type: firstAvailableType,
    issue_date: document?.issue_date
      ? format(new Date(document.issue_date), 'yyyy-MM-dd')
      : '',
    expiry_date: document?.expiry_date
      ? format(new Date(document.expiry_date), 'yyyy-MM-dd')
      : null,
    issuer_name: document?.issuer_name ?? null,
    certificate_number: document?.certificate_number ?? null,
    file_id: document?.file?.id ?? null,
    notes: document?.notes ?? null,
  };

  // Mutations for create and update
  const createMutation = useMutation({
    mutationFn: (data: ComplianceDocumentCreateInput) =>
      complianceDocumentsApi.create(studentId, data),
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<ComplianceDocumentCreateInput>) =>
      complianceDocumentsApi.update(studentId, document!.id, data),
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const onSubmit: SubmitHandler<ComplianceDocumentCreateInput> = async (
    data
  ) => {
    try {
      if (!isEdit) {
        // Create new document - send all fields
        const payload = {
          ...data,
          expiry_date: documentTypeExpires(data.document_type)
            ? data.expiry_date
            : null,
        };
        const res = await createMutation.mutateAsync(payload);
        wasSubmittedRef.current = true; // Mark as submitted before closing
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, studentId],
        });
        onSuccess?.(res.data.data);
        onClose?.();
        toast.success(t('modal.createSuccess'));
      } else {
        // Update existing document - only send changed fields
        const dirtyFields = dirtyFieldsRef.current;

        // Build payload with only changed fields
        const changedPayload: Partial<ComplianceDocumentCreateInput> = {};
        const fields = Object.keys(
          data
        ) as (keyof ComplianceDocumentCreateInput)[];

        for (const field of fields) {
          if (dirtyFields[field]) {
            // Field was changed
            if (field === 'expiry_date') {
              changedPayload[field] = documentTypeExpires(data.document_type)
                ? data.expiry_date
                : null;
            } else {
              (changedPayload as any)[field] = data[field];
            }
          }
        }

        // If no fields changed, don't submit
        if (Object.keys(changedPayload).length === 0) {
          onClose?.();
          return;
        }

        const res = await updateMutation.mutateAsync(changedPayload);
        wasSubmittedRef.current = true; // Mark as submitted before closing
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, studentId],
        });
        onSuccess?.(res.data.data);
        onClose?.();
        toast.success(t('modal.updateSuccess'));
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        (isEdit ? t('modal.updateError') : t('modal.createError'));
      showError(errorMessage, { title: tForms('error') });
    }
  };

  // Document type options - filter out already-uploaded types when creating
  const documentTypeOptions = useMemo(() => {
    const availableTypes = isEdit
      ? COMPLIANCE_DOCUMENT_TYPES // Show all types when editing
      : COMPLIANCE_DOCUMENT_TYPES.filter(
          (type) => !uploadedDocumentTypes.includes(type)
        );

    return availableTypes.map((type) => ({
      value: type,
      name: DOCUMENT_TYPE_LABELS[type]?.[locale as 'de' | 'en'] || type,
      label: DOCUMENT_TYPE_LABELS[type]?.[locale as 'de' | 'en'] || type,
    }));
  }, [locale, isEdit, uploadedDocumentTypes]);

  // Translation function for validation schema
  const getValidationMessage = (key: string, params?: any) => {
    // Map schema keys to forms.validation keys
    const keyMap: Record<string, string> = {
      'validation.required': 'validation.required',
      'validation.maxLength': 'validation.maxLength',
      'validation.expiryDateRequired': 'validation.expiryDateRequired',
      'validation.expiryAfterIssue': 'validation.expiryAfterIssue',
    };
    const mappedKey = keyMap[key] || `validation.${key.split('.').pop()}`;
    return tForms(mappedKey as any, params);
  };

  // Show message when all documents have been uploaded
  if (allDocumentsUploaded) {
    return (
      <div className="m-auto w-full max-w-xl">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <PiCheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <Title as="h3" className="mb-2 text-lg text-green-700">
            {t('modal.allDocumentsUploadedTitle')}
          </Title>
          <Text className="mb-6 text-gray-500">
            {t('modal.allDocumentsUploadedMessage')}
          </Text>
          <Button variant="outline" onClick={onClose}>
            {tForms('buttons.close')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="m-auto w-full max-w-xl">
      <Title as="h3" className="mb-6 text-lg">
        {isEdit ? t('modal.editTitle') : t('modal.createTitle')}
      </Title>

      <Form<ComplianceDocumentCreateInput>
        validationSchema={createComplianceDocumentSchema(getValidationMessage)}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({
          control,
          watch,
          formState: { errors, isValid, isDirty, dirtyFields },
        }) => {
          const documentType = watch('document_type');
          const showExpiryDate = documentTypeExpires(documentType);

          // For edit mode, check if any fields have changed
          const hasChanges = isEdit
            ? isDirty && Object.keys(dirtyFields).length > 0
            : true;

          // Update ref with current dirty fields for submit handler
          dirtyFieldsRef.current = dirtyFields;

          return (
            <>
              <div className="flex flex-col gap-5 text-gray-700">
                {/* Document Type - disabled on edit */}
                <Controller
                  control={control}
                  name="document_type"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <Select
                      name="document_type"
                      label={t('fields.documentType') + ' *'}
                      placeholder={t('fields.documentTypePlaceholder')}
                      options={documentTypeOptions}
                      selectedKeys={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      value={value}
                      returnType="string"
                      isDisabled={isEdit}
                      errorMessage={errors?.document_type?.message as string}
                    />
                  )}
                />

                {/* Issue Date */}
                <Controller
                  control={control}
                  name="issue_date"
                  render={({ field: { onChange, value, onBlur } }) => (
                    <DatePicker
                      label={t('fields.issueDate') + ' *'}
                      placeholderText={t('fields.issueDatePlaceholder')}
                      selected={value ? new Date(value) : null}
                      onChange={(date: Date | null) =>
                        onChange(date ? format(date, 'yyyy-MM-dd') : '')
                      }
                      onBlur={onBlur}
                      maxDate={new Date()}
                      dateFormat="dd.MM.yyyy"
                      error={errors?.issue_date?.message as string}
                    />
                  )}
                />

                {/* Expiry Date - conditional */}
                {showExpiryDate && (
                  <Controller
                    control={control}
                    name="expiry_date"
                    render={({ field: { onChange, value, onBlur } }) => (
                      <DatePicker
                        label={t('fields.expiryDate') + ' *'}
                        placeholderText={t('fields.expiryDatePlaceholder')}
                        selected={value ? new Date(value) : null}
                        onChange={(date: Date | null) =>
                          onChange(date ? format(date, 'yyyy-MM-dd') : null)
                        }
                        onBlur={onBlur}
                        minDate={new Date()}
                        dateFormat="dd.MM.yyyy"
                        error={errors?.expiry_date?.message as string}
                      />
                    )}
                  />
                )}

                {/* Issuer Name */}
                <Controller
                  control={control}
                  name="issuer_name"
                  render={({ field }) => (
                    <Input
                      {...field}
                      color="primary"
                      value={field.value || ''}
                      label={t('fields.issuerName')}
                      placeholder={t('fields.issuerNamePlaceholder')}
                      error={errors?.issuer_name?.message as string}
                    />
                  )}
                />

                {/* Certificate Number */}
                <Controller
                  control={control}
                  name="certificate_number"
                  render={({ field }) => (
                    <Input
                      {...field}
                      color="primary"
                      value={field.value || ''}
                      label={t('fields.certificateNumber')}
                      placeholder={t('fields.certificateNumberPlaceholder')}
                      error={errors?.certificate_number?.message as string}
                    />
                  )}
                />

                {/* File Upload */}
                <Controller
                  control={control}
                  name="file_id"
                  render={({ field: { onChange, value } }) => (
                    <SingleFileUpload
                      label={t('fields.document')}
                      value={value}
                      onChange={onChange}
                      existingFile={document?.file}
                      accept={
                        documentType === 'BIOMETRIC_PHOTO'
                          ? ['image/*', 'application/pdf']
                          : ['application/pdf']
                      }
                      error={errors?.file_id?.message as string}
                      preventDeleteOnUnmount={
                        isSubmitting || wasSubmittedRef.current
                      }
                      onPreview={handleFilePreview}
                      isPrivate
                    />
                  )}
                />

                {/* Notes */}
                <Controller
                  control={control}
                  name="notes"
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      color="primary"
                      value={field.value || ''}
                      label={t('fields.notes')}
                      placeholder={t('fields.notesPlaceholder')}
                      error={errors?.notes?.message as string}
                      rows={3}
                    />
                  )}
                />
              </div>

              {/* Actions */}
              <div className="mt-8 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  {tForms('buttons.cancel')}
                </Button>
                <Button
                  type="submit"
                  isLoading={isSubmitting}
                  disabled={!isValid || isSubmitting || !hasChanges}
                  color="primary"
                >
                  {isEdit ? tForms('buttons.save') : tForms('buttons.create')}
                </Button>
              </div>
            </>
          );
        }}
      </Form>
    </div>
  );
}
