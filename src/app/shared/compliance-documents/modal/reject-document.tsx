'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler } from 'react-hook-form';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  RejectionReasonInput,
  rejectionReasonSchema,
} from '@/utils/validators/compliance-document-schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TComplianceDocument,
  DOCUMENT_TYPE_LABELS,
} from '@/types/compliance-documents';
import complianceDocumentsApi from '@/data/api/fs-manager/compliance-documents-api';
import { useTranslations, useLocale } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import { PiWarningCircle } from 'react-icons/pi';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface RejectDocumentModalProps {
  studentId: string;
  document: TComplianceDocument;
  onClose?: VoidFunction;
  onSuccess?: () => void;
}

export default function RejectDocumentModal({
  studentId,
  document,
  onClose,
  onSuccess,
}: RejectDocumentModalProps) {
  const [reset] = useState({});
  const t = useTranslations('compliance');
  const tForms = useTranslations('forms');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  // Get localized document type name
  const documentTypeName =
    document.document_type_name ||
    DOCUMENT_TYPE_LABELS[document.document_type]?.[locale as 'de' | 'en'] ||
    document.document_type;

  const defaultValues: RejectionReasonInput = {
    rejection_reason: '',
  };

  const rejectMutation = useMutation({
    mutationFn: (data: { status: 'REJECTED'; rejection_reason: string }) =>
      complianceDocumentsApi.update(studentId, document.id, data),
  });

  const isSubmitting = rejectMutation.isPending;

  const onSubmit: SubmitHandler<RejectionReasonInput> = async (data) => {
    try {
      await rejectMutation.mutateAsync({
        status: 'REJECTED',
        rejection_reason: data.rejection_reason,
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, studentId],
      });
      onSuccess?.();
      onClose?.();
      toast.success(t('modal.rejectSuccess'));
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || t('modal.rejectError');
      showError(errorMessage, { title: tForms('error') });
    }
  };

  // Translation function for validation schema
  const getValidationMessage = (key: string, params?: any) => {
    const keyMap: Record<string, string> = {
      'validation.required': 'validation.required',
      'validation.maxLength': 'validation.maxLength',
    };
    const mappedKey = keyMap[key] || `validation.${key.split('.').pop()}`;
    return tForms(mappedKey as any, params);
  };

  return (
    <div className="m-auto w-full max-w-md ">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <PiWarningCircle className="h-6 w-6" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {t('modal.rejectTitle')}
          </Title>
          <p className="text-sm text-gray-500">{documentTypeName}</p>
        </div>
      </div>

      <Form<RejectionReasonInput>
        validationSchema={rejectionReasonSchema(getValidationMessage)}
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({ control, formState: { errors, isValid } }) => (
          <>
            <Controller
              control={control}
              name="rejection_reason"
              render={({ field }) => (
                <Textarea
                  {...field}
                  label={t('fields.rejectionReason') + ' *'}
                  placeholder={t('fields.rejectionReasonPlaceholder')}
                  error={errors?.rejection_reason?.message as string}
                  rows={4}
                />
              )}
            />

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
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
                color="danger"
                isLoading={isSubmitting}
                disabled={!isValid || isSubmitting}
              >
                {t('actions.reject')}
              </Button>
            </div>
          </>
        )}
      </Form>
    </div>
  );
}
