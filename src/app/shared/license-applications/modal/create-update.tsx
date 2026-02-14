'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Controller,
  SubmitHandler,
  UseFormTrigger,
  Control,
  FieldErrors,
} from 'react-hook-form';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { Title } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  LicenseApplicationCreateInput,
  createLicenseApplicationSchema,
  updateLicenseApplicationSchema,
} from '@/utils/validators/license-application-schema';
import {
  TLicenseApplication,
  ApplicationStatus,
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
} from '@/types/license-application';
import {
  DOCUMENT_TYPE_LABELS,
  ComplianceDocumentType,
} from '@/types/compliance-documents';
import { TClass } from '@/data/api/helper/fahrschule/class';
import {
  useCreateLicenseApplication,
  useUpdateLicenseApplication,
} from '@/hooks/api/use-license-applications';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import complianceDocumentsApi from '@/data/api/fs-manager/compliance-documents-api';
import Select from '@/components/ui/select-dropdown';
import { DatePicker } from '@/components/ui/datepicker';
import { useTranslations, useLocale } from 'next-intl';
import { format } from 'date-fns';
import { PiWarningCircle, PiCheckCircle } from 'react-icons/pi';

// Inner component to use hooks properly inside Form render prop
interface FormContentProps {
  control: Control<LicenseApplicationCreateInput>;
  trigger: UseFormTrigger<LicenseApplicationCreateInput>;
  errors: FieldErrors<LicenseApplicationCreateInput>;
  isValid: boolean;
  watch: (name: keyof LicenseApplicationCreateInput) => any;
  isEdit: boolean;
  isSubmitting: boolean;
  defaultValues: LicenseApplicationCreateInput;
  classOptions: { value: string; name: string; label: string }[];
  statusOptions: { value: string; name: string; label: string }[];
  allDocumentsVerified: boolean;
  unverifiedDocuments: any[];
  t: (key: string, params?: any) => string;
  locale: string;
  onClose?: VoidFunction;
}

function FormContent({
  control,
  trigger,
  errors,
  isValid,
  watch,
  isEdit,
  isSubmitting,
  defaultValues,
  classOptions,
  statusOptions,
  allDocumentsVerified,
  unverifiedDocuments,
  t,
  locale,
  onClose,
}: FormContentProps) {
  const currentStatus = watch('status');
  const currentClassId = watch('class_id');
  const currentSubmissionDate = watch('submission_date');
  const currentApprovalDate = watch('approval_date');
  const currentExpiryDate = watch('expiry_date');
  const currentRejectionReason = watch('rejection_reason');
  const currentAuthorityReference = watch('authority_reference');
  const currentNotes = watch('notes');

  // Re-trigger validation when status changes to properly evaluate conditional requirements
  useEffect(() => {
    trigger([
      'submission_date',
      'approval_date',
      'expiry_date',
      'rejection_reason',
    ]);
  }, [currentStatus, trigger]);

  const showSubmissionDate =
    currentStatus === ApplicationStatus.SUBMITTED ||
    currentStatus === ApplicationStatus.APPROVED ||
    currentStatus === ApplicationStatus.REJECTED;
  const showApprovalDate = currentStatus === ApplicationStatus.APPROVED;
  const showExpiryDate = currentStatus === ApplicationStatus.APPROVED;
  const showRejectionReason = currentStatus === ApplicationStatus.REJECTED;

  // Check if can submit to SUBMITTED status
  const canSubmitToAuthority =
    currentStatus === ApplicationStatus.SUBMITTED && !allDocumentsVerified;

  // Compute if all required conditional fields are filled based on current status
  const hasRequiredFields = useMemo(() => {
    // Class ID is always required for create
    if (!isEdit && !currentClassId) return false;

    // Check conditional requirements based on status
    if (
      currentStatus === ApplicationStatus.SUBMITTED ||
      currentStatus === ApplicationStatus.APPROVED ||
      currentStatus === ApplicationStatus.REJECTED
    ) {
      if (!currentSubmissionDate) return false;
    }

    if (currentStatus === ApplicationStatus.APPROVED) {
      if (!currentApprovalDate || !currentExpiryDate) return false;
    }

    if (currentStatus === ApplicationStatus.REJECTED) {
      if (!currentRejectionReason) return false;
    }

    return true;
  }, [
    currentStatus,
    currentClassId,
    currentSubmissionDate,
    currentApprovalDate,
    currentExpiryDate,
    currentRejectionReason,
    isEdit,
  ]);

  // Check if there are any changes (for edit mode)
  const hasChanges = useMemo(() => {
    if (!isEdit) return true; // Always allow save for create mode

    // Compare each field with original values
    if (currentStatus !== defaultValues.status) return true;
    if (currentSubmissionDate !== defaultValues.submission_date) return true;
    if (currentApprovalDate !== defaultValues.approval_date) return true;
    if (currentExpiryDate !== defaultValues.expiry_date) return true;
    if (currentRejectionReason !== (defaultValues.rejection_reason ?? null))
      return true;
    if (
      currentAuthorityReference !== (defaultValues.authority_reference ?? null)
    )
      return true;
    if (currentNotes !== (defaultValues.notes ?? null)) return true;

    return false;
  }, [
    currentStatus,
    currentSubmissionDate,
    currentApprovalDate,
    currentExpiryDate,
    currentRejectionReason,
    currentAuthorityReference,
    currentNotes,
    defaultValues,
    isEdit,
  ]);

  // Button should be disabled if form is invalid, submitting, missing required fields, or no changes (edit mode)
  const isButtonDisabled =
    !isValid || isSubmitting || !hasRequiredFields || !hasChanges;

  return (
    <>
      <div className="flex flex-col gap-5 text-gray-700">
        {/* Class Selection - disabled on edit */}
        <Controller
          control={control}
          name="class_id"
          render={({ field: { onChange, value, onBlur } }) => (
            <Select
              name="class_id"
              label={t('fields.class') + ' *'}
              placeholder={t('modal.selectClass')}
              options={classOptions}
              selectedKeys={value}
              onBlur={onBlur}
              onChange={onChange}
              value={value}
              returnType="string"
              isDisabled={isEdit}
              errorMessage={errors?.class_id?.message as string}
            />
          )}
        />

        {/* Status Selection */}
        <Controller
          control={control}
          name="status"
          render={({ field: { onChange, value, onBlur } }) => (
            <Select
              name="status"
              label={t('fields.status') + ' *'}
              placeholder={t('modal.selectStatus')}
              options={statusOptions}
              selectedKeys={value}
              onBlur={onBlur}
              onChange={onChange}
              value={value}
              returnType="string"
              errorMessage={errors?.status?.message as string}
            />
          )}
        />

        {/* Document verification warning */}
        {canSubmitToAuthority && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-600/10">
            <div className="flex items-start gap-3">
              <PiWarningCircle className="h-5 w-5 flex-shrink-0 text-amber-600" />
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-200">
                  {t('documentsCheck.missingDocuments')}
                </p>
                <p className="mt-1 text-sm text-amber-700 dark:text-amber-100">
                  {t('documentsCheck.cannotSubmit')}
                </p>
                {unverifiedDocuments.length > 0 && (
                  <ul className="mt-2 list-inside list-disc text-sm text-amber-700 dark:text-amber-100">
                    {unverifiedDocuments.map((doc) => (
                      <li key={doc.id}>
                        {doc.document_type_name ||
                          DOCUMENT_TYPE_LABELS[
                            doc.document_type as ComplianceDocumentType
                          ]?.[locale as 'de' | 'en'] ||
                          doc.document_type}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* All documents verified indicator */}
        {currentStatus === ApplicationStatus.SUBMITTED &&
          allDocumentsVerified && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <PiCheckCircle className="h-5 w-5 flex-shrink-0 text-green-600" />
                <p className="font-medium text-green-800">
                  {t('documentsCheck.allVerified')}
                </p>
              </div>
            </div>
          )}

        {/* Submission Date */}
        {showSubmissionDate && (
          <Controller
            control={control}
            name="submission_date"
            render={({ field: { onChange, value, onBlur } }) => (
              <DatePicker
                label={t('fields.submissionDate') + ' *'}
                placeholderText="dd.MM.yyyy"
                selected={value ? new Date(value) : null}
                onChange={(date: Date | null) =>
                  onChange(date ? format(date, 'yyyy-MM-dd') : null)
                }
                onBlur={onBlur}
                maxDate={new Date()}
                dateFormat="dd.MM.yyyy"
                error={errors?.submission_date?.message as string}
                showMonthDropdown
                showYearDropdown
              />
            )}
          />
        )}

        {/* Approval Date */}
        {showApprovalDate && (
          <Controller
            control={control}
            name="approval_date"
            render={({ field: { onChange, value, onBlur } }) => (
              <DatePicker
                label={t('fields.approvalDate') + ' *'}
                placeholderText="dd.MM.yyyy"
                selected={value ? new Date(value) : null}
                onChange={(date: Date | null) =>
                  onChange(date ? format(date, 'yyyy-MM-dd') : null)
                }
                onBlur={onBlur}
                maxDate={new Date()}
                dateFormat="dd.MM.yyyy"
                error={errors?.approval_date?.message as string}
                showMonthDropdown
                showYearDropdown
              />
            )}
          />
        )}

        {/* Expiry Date */}
        {showExpiryDate && (
          <Controller
            control={control}
            name="expiry_date"
            render={({ field: { onChange, value, onBlur } }) => (
              <DatePicker
                label={t('fields.expiryDate') + ' *'}
                placeholderText="dd.MM.yyyy"
                selected={value ? new Date(value) : null}
                onChange={(date: Date | null) =>
                  onChange(date ? format(date, 'yyyy-MM-dd') : null)
                }
                onBlur={onBlur}
                minDate={new Date()}
                dateFormat="dd.MM.yyyy"
                error={errors?.expiry_date?.message as string}
                showMonthDropdown
                showYearDropdown
              />
            )}
          />
        )}

        {/* Rejection Reason */}
        {showRejectionReason && (
          <Controller
            control={control}
            name="rejection_reason"
            render={({ field: { onChange, value, onBlur } }) => (
              <Textarea
                label={t('fields.rejectionReason') + ' *'}
                placeholder={t('fields.rejectionReason')}
                value={value || ''}
                onChange={onChange}
                color="primary"
                onBlur={onBlur}
                error={errors?.rejection_reason?.message as string}
                rows={3}
              />
            )}
          />
        )}

        {/* Authority Reference */}
        <Controller
          control={control}
          name="authority_reference"
          render={({ field: { onChange, value, onBlur } }) => (
            <Input
              label={t('fields.authorityReference')}
              placeholder={t('fields.authorityReference')}
              value={value || ''}
              color="primary"
              onChange={onChange}
              onBlur={onBlur}
              error={errors?.authority_reference?.message as string}
            />
          )}
        />

        {/* Notes */}
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, value, onBlur } }) => (
            <Textarea
              label={t('fields.notes')}
              placeholder={t('fields.notes')}
              value={value || ''}
              color="primary"
              onChange={onChange}
              onBlur={onBlur}
              error={errors?.notes?.message as string}
              rows={3}
            />
          )}
        />
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          {t('actions.cancel')}
        </Button>
        <Button
          type="submit"
          isLoading={isSubmitting}
          disabled={isButtonDisabled}
          color="primary"
        >
          {t('actions.save')}
        </Button>
      </div>
    </>
  );
}

interface CreateUpdateLicenseApplicationProps {
  studentId: string;
  studentClasses: TClass[];
  application?: TLicenseApplication;
  existingApplicationClassIds?: string[];
  onClose?: VoidFunction;
  onSuccess?: (app: TLicenseApplication) => void;
}

export default function CreateUpdateLicenseApplication({
  studentId,
  studentClasses,
  application,
  existingApplicationClassIds = [],
  onClose,
  onSuccess,
}: CreateUpdateLicenseApplicationProps) {
  const [reset] = useState({});
  const t = useTranslations('licenseApplications');
  const tForms = useTranslations('forms');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();
  const locale = useLocale();

  const isEdit = !!application;

  const createMutation = useCreateLicenseApplication();
  const updateMutation = useUpdateLicenseApplication();

  // Fetch compliance documents to check if all are verified
  const { data: complianceData } = useQuery({
    queryKey: [QUERY_KEYS.COMPLIANCE_DOCUMENTS, studentId],
    queryFn: () => complianceDocumentsApi.getAll(studentId),
    enabled: !!studentId,
  });

  const complianceDocuments = useMemo(() => {
    return complianceData?.data?.data || [];
  }, [complianceData]);

  const allDocumentsVerified = useMemo(() => {
    if (complianceDocuments.length === 0) return false;
    return complianceDocuments.every((doc) => doc.status === 'VERIFIED');
  }, [complianceDocuments]);

  const unverifiedDocuments = useMemo(() => {
    return complianceDocuments.filter((doc) => doc.status !== 'VERIFIED');
  }, [complianceDocuments]);

  const defaultValues: LicenseApplicationCreateInput = {
    class_id: application?.class_id ?? '',
    status: application?.status ?? ApplicationStatus.NOT_STARTED,
    submission_date: application?.submission_date
      ? format(new Date(application.submission_date), 'yyyy-MM-dd')
      : null,
    approval_date: application?.approval_date
      ? format(new Date(application.approval_date), 'yyyy-MM-dd')
      : null,
    expiry_date: application?.expiry_date
      ? format(new Date(application.expiry_date), 'yyyy-MM-dd')
      : null,
    rejection_reason: application?.rejection_reason ?? null,
    authority_reference: application?.authority_reference ?? null,
    notes: application?.notes ?? null,
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  // Helper to get only changed fields for update
  const getChangedFields = (
    data: LicenseApplicationCreateInput
  ): Partial<LicenseApplicationCreateInput> => {
    if (!application) return data;

    const changedFields: Partial<LicenseApplicationCreateInput> = {};

    // Compare each field with original values
    if (data.status !== application.status) {
      changedFields.status = data.status;
    }
    if (data.submission_date !== defaultValues.submission_date) {
      changedFields.submission_date = data.submission_date;
    }
    if (data.approval_date !== defaultValues.approval_date) {
      changedFields.approval_date = data.approval_date;
    }
    if (data.expiry_date !== defaultValues.expiry_date) {
      changedFields.expiry_date = data.expiry_date;
    }
    if (data.rejection_reason !== (application.rejection_reason ?? null)) {
      changedFields.rejection_reason = data.rejection_reason;
    }
    if (
      data.authority_reference !== (application.authority_reference ?? null)
    ) {
      changedFields.authority_reference = data.authority_reference;
    }
    if (data.notes !== (application.notes ?? null)) {
      changedFields.notes = data.notes;
    }

    return changedFields;
  };

  const onSubmit: SubmitHandler<LicenseApplicationCreateInput> = async (
    data
  ) => {
    try {
      if (!isEdit) {
        const result = await createMutation.mutateAsync({
          studentId,
          data: {
            class_id: data.class_id,
            status: data.status as ApplicationStatus,
            submission_date: data.submission_date,
            approval_date: data.approval_date,
            expiry_date: data.expiry_date,
            rejection_reason: data.rejection_reason,
            authority_reference: data.authority_reference,
            notes: data.notes,
          },
        });
        onSuccess?.(result);
        onClose?.();
      } else {
        // Only send changed fields for update
        const changedFields = getChangedFields(data);

        // If no fields changed, just close the modal
        if (Object.keys(changedFields).length === 0) {
          onClose?.();
          return;
        }

        const result = await updateMutation.mutateAsync({
          studentId,
          applicationId: application.id,
          data: {
            ...(changedFields.status && {
              status: changedFields.status as ApplicationStatus,
            }),
            ...(changedFields.submission_date !== undefined && {
              submission_date: changedFields.submission_date,
            }),
            ...(changedFields.approval_date !== undefined && {
              approval_date: changedFields.approval_date,
            }),
            ...(changedFields.expiry_date !== undefined && {
              expiry_date: changedFields.expiry_date,
            }),
            ...(changedFields.rejection_reason !== undefined && {
              rejection_reason: changedFields.rejection_reason,
            }),
            ...(changedFields.authority_reference !== undefined && {
              authority_reference: changedFields.authority_reference,
            }),
            ...(changedFields.notes !== undefined && {
              notes: changedFields.notes,
            }),
          },
        });
        onSuccess?.(result);
        onClose?.();
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        (isEdit
          ? tForms('errors.updateFailed')
          : tForms('errors.createFailed'));
      showError(errorMessage, { title: tCommon('error') });
    }
  };

  // Filter out classes that already have applications (for create mode)
  const availableClasses = useMemo(() => {
    if (isEdit) {
      return studentClasses;
    }
    return studentClasses.filter(
      (cls) => !existingApplicationClassIds.includes(cls.id)
    );
  }, [studentClasses, existingApplicationClassIds, isEdit]);

  const classOptions = useMemo(
    () =>
      availableClasses.map((cls) => ({
        value: cls.id,
        name: cls.name,
        label: cls.name,
      })),
    [availableClasses]
  );

  const statusOptions = useMemo(
    () =>
      APPLICATION_STATUSES.map((status) => ({
        value: status,
        name:
          APPLICATION_STATUS_LABELS[status as ApplicationStatus]?.[
            locale as 'de' | 'en'
          ] || status,
        label:
          APPLICATION_STATUS_LABELS[status as ApplicationStatus]?.[
            locale as 'de' | 'en'
          ] || status,
      })),
    [locale]
  );

  // Translation function for validation schema
  const getValidationMessage = (key: string, params?: any) => {
    // Try license applications namespace first
    try {
      return t(key as any, params);
    } catch {
      // Fallback to forms namespace
      const mappedKey = key.startsWith('validation.')
        ? key
        : `validation.${key.split('.').pop()}`;
      return tForms(mappedKey as any, params);
    }
  };

  return (
    <div className="m-auto w-full max-w-xl">
      <Title as="h3" className="mb-6 text-lg">
        {isEdit ? t('modal.editTitle') : t('modal.createTitle')}
      </Title>

      <Form<LicenseApplicationCreateInput>
        validationSchema={
          (isEdit
            ? updateLicenseApplicationSchema(getValidationMessage)
            : createLicenseApplicationSchema(getValidationMessage)) as any
        }
        resetValues={reset}
        onSubmit={onSubmit}
        defaultValues={defaultValues}
        useFormProps={{ mode: 'all' }}
      >
        {({ control, watch, trigger, formState: { errors, isValid } }) => (
          <FormContent
            control={control}
            trigger={trigger}
            errors={errors}
            isValid={isValid}
            watch={watch}
            isEdit={isEdit}
            isSubmitting={isSubmitting}
            defaultValues={defaultValues}
            classOptions={classOptions}
            statusOptions={statusOptions}
            allDocumentsVerified={allDocumentsVerified}
            unverifiedDocuments={unverifiedDocuments}
            t={t}
            locale={locale}
            onClose={onClose}
          />
        )}
      </Form>
    </div>
  );
}
