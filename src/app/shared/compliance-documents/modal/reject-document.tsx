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
import { useMutation, useQueryClient } from 'react-query';
import { TComplianceDocument } from '@/types/compliance-documents';
import complianceDocumentsApi from '@/data/api/fs-manager/compliance-documents-api';
import { useTranslations } from 'next-intl';
import { QUERY_KEYS } from '@/config/query-config';
import { PiWarningCircle } from 'react-icons/pi';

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
  const queryClient = useQueryClient();

  const defaultValues: RejectionReasonInput = {
    rejection_reason: '',
  };

  const rejectMutation = useMutation(
    (data: { status: 'REJECTED'; rejection_reason: string }) =>
      complianceDocumentsApi.update(studentId, document.id, data)
  );

  const isSubmitting = rejectMutation.isLoading;

  const onSubmit: SubmitHandler<RejectionReasonInput> = async (data) => {
    try {
      await rejectMutation.mutateAsync({
        status: 'REJECTED',
        rejection_reason: data.rejection_reason,
      });
      queryClient.invalidateQueries([
        QUERY_KEYS.COMPLIANCE_DOCUMENTS,
        studentId,
      ]);
      onSuccess?.();
      onClose?.();
      toast.success(t('modal.rejectSuccess'));
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message || t('modal.rejectError');
      toast.error(errorMessage);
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
    <div className="m-auto w-full max-w-md p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <PiWarningCircle className="h-6 w-6" />
        </div>
        <div>
          <Title as="h3" className="text-lg">
            {t('modal.rejectTitle')}
          </Title>
          <p className="text-sm text-gray-500">
            {document.document_type_name || document.document_type}
          </p>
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
                {tForms('actions.cancel')}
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
