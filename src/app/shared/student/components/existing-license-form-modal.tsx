'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DatePicker } from '@/components/ui/datepicker';
import { FileInput } from '@/components/ui/file-input';
import CheckboxComponent from '@/components/ui/checkbox-component';
import Spinner from '@/components/ui/spinner';
import { PiX, PiFile, PiFileImage, PiDownload } from 'react-icons/pi';
import {
  useCommonTranslation,
  useFormsTranslation,
} from '@/hooks/use-translation';
import SimpleBar from 'simplebar-react';
import dynamic from 'next/dynamic';
import SelectLoader from '@/components/loader/select-loader';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import filesApi from '@/data/api/fs-manager/files-api';
import FilePreviewModal from '@/app/shared/file/manager/file-list/file-preview-modal';
import type { CreateExistingLicensePayload } from '@/data/api/fs-manager/student-class-api';
import type { ExistingLicenseFormModalProps } from './types';
import 'simplebar-react/dist/simplebar.min.css';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

const MultiSelect = dynamic(() => import('@/components/ui/multi-select'), {
  ssr: false,
  loading: () => <SelectLoader />,
});

export default function ExistingLicenseFormModal({
  studentName,
  classOptions,
  license,
  isResubmit = false,
  onSubmit,
  onClose,
}: ExistingLicenseFormModalProps) {
  const { t } = useFormsTranslation();
  const { t: tCommon } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const [isLoading, setIsLoading] = useState(false);
  const [classId, setClassId] = useState(license?.class_id || '');
  const [issueDate, setIssueDate] = useState<Date | null>(
    license?.issue_date ? new Date(license.issue_date) : null
  );
  const [expiryDate, setExpiryDate] = useState<Date | null>(
    license?.expiry_date ? new Date(license.expiry_date) : null
  );
  const [licenseNumber, setLicenseNumber] = useState(
    license?.license_number || ''
  );
  const [issuingAuthority, setIssuingAuthority] = useState(
    license?.issuing_authority || ''
  );
  const [isBf17, setIsBf17] = useState(license?.is_bf17 || false);
  const [restrictions, setRestrictions] = useState(license?.restrictions || '');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isViewingProof, setIsViewingProof] = useState(false);
  const { openModal: openNestedModal } = useStackedModal();

  const isEditing = !!license && !isResubmit;

  // Handler to view existing proof document
  const handleViewExistingProof = async () => {
    if (!license?.file_id || !license?.file) return;

    setIsViewingProof(true);
    try {
      const signedUrl = await filesApi.viewFile(license.file_id);
      openNestedModal(
        <FilePreviewModal
          file={{
            original_name: license.file.original_name,
            type: license.file.type,
          }}
          previewUrl={signedUrl}
        />,
        { size: '4xl', isDismissible: true }
      );
    } catch (error) {
      showError(tCommon('studentClassManagement.errors.failedToLoadFile'), {
        title: tCommon('error'),
      });
    } finally {
      setIsViewingProof(false);
    }
  };

  // Track initial values for change detection
  const initialValues = useMemo(
    () => ({
      classId: license?.class_id || '',
      issueDate: license?.issue_date
        ? new Date(license.issue_date).toISOString().split('T')[0]
        : '',
      expiryDate: license?.expiry_date
        ? new Date(license.expiry_date).toISOString().split('T')[0]
        : '',
      licenseNumber: license?.license_number || '',
      issuingAuthority: license?.issuing_authority || '',
      isBf17: license?.is_bf17 || false,
      restrictions: license?.restrictions || '',
    }),
    [license]
  );

  // Check if form is valid
  const isFormValid = useMemo(() => {
    // For resubmit, class_id comes from the license
    if (!isEditing && !isResubmit && !classId) return false;
    if (!issueDate) return false;
    return true;
  }, [isEditing, isResubmit, classId, issueDate]);

  // Check if form has changes (for edit mode)
  const hasChanges = useMemo(() => {
    if (!isEditing || isResubmit) return true; // For new licenses or resubmit, always allow submit if valid

    const currentIssueDate = issueDate
      ? issueDate.toISOString().split('T')[0]
      : '';
    const currentExpiryDate = expiryDate
      ? expiryDate.toISOString().split('T')[0]
      : '';

    return (
      currentIssueDate !== initialValues.issueDate ||
      currentExpiryDate !== initialValues.expiryDate ||
      licenseNumber !== initialValues.licenseNumber ||
      issuingAuthority !== initialValues.issuingAuthority ||
      isBf17 !== initialValues.isBf17 ||
      restrictions !== initialValues.restrictions ||
      proofFile !== null // New file selected counts as a change
    );
  }, [
    isEditing,
    issueDate,
    expiryDate,
    licenseNumber,
    issuingAuthority,
    isBf17,
    restrictions,
    initialValues,
    proofFile,
  ]);

  const isSubmitDisabled = isLoading || !isFormValid || !hasChanges;

  const handleSubmit = async () => {
    if (!isEditing && !isResubmit && !classId) {
      showError(tCommon('forms.validation.required'), {
        title: tCommon('error'),
      });
      return;
    }
    if (!issueDate) {
      showError(tCommon('forms.validation.required'), {
        title: tCommon('error'),
      });
      return;
    }

    const payload: CreateExistingLicensePayload = {
      // For resubmit, use the license's class_id; for edit use license's class_id; otherwise use selected classId
      class_id: isResubmit
        ? license!.class_id
        : isEditing
        ? license!.class_id
        : classId,
      issue_date: issueDate.toISOString().split('T')[0],
      expiry_date: expiryDate
        ? expiryDate.toISOString().split('T')[0]
        : undefined,
      license_number: licenseNumber || undefined,
      issuing_authority: issuingAuthority || undefined,
      is_bf17: isBf17,
      restrictions: restrictions || undefined,
      proof_file: proofFile || undefined,
    };

    setIsLoading(true);
    try {
      await onSubmit(payload);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">
          {isResubmit
            ? tCommon('studentClassManagement.resubmitLicense')
            : isEditing
            ? tCommon('studentClassManagement.editLicense')
            : tCommon('studentClassManagement.addLicense')}
        </h2>
        <Button variant="text" onClick={onClose} className="p-2">
          <PiX className="h-5 w-5" />
        </Button>
      </div>

      <p className="mb-4 text-sm text-gray-600">
        {tCommon('forms.labels.student')}: <strong>{studentName}</strong>
      </p>

      <SimpleBar className="max-h-[60vh]">
        <div className="space-y-4 pr-2">
          {/* Class Selection (only for new licenses, not edit or resubmit) */}
          {!isEditing && !isResubmit && (
            <MultiSelect
              options={classOptions}
              label={`${t('studentRegistration.labels.classes')} *`}
              value={classId ? [classId] : []}
              onChange={(selected) => setClassId(String(selected[0] || ''))}
              withSection
              searchable
              clearable
              placeholder={t('studentRegistration.placeholders.selectClasses')}
              disablePortal
            />
          )}

          {/* Show class as read-only for edit or resubmit */}
          {(isEditing || isResubmit) && (
            <div className="rounded-lg bg-gray-100 p-3">
              <span className="text-sm text-gray-600">
                {t('studentRegistration.labels.classes')}:
              </span>
              <span className="ml-2 font-medium">{license?.class.name}</span>
            </div>
          )}

          {/* Issue Date */}
          <DatePicker
            selected={issueDate}
            onChange={(date) => setIssueDate(date as Date | null)}
            inputProps={{
              label: `${t('studentRegistration.labels.issueDate')} *`,
            }}
            placeholderText={t('studentRegistration.placeholders.selectDate')}
            maxDate={new Date()}
            showYearDropdown
            scrollableYearDropdown
            showMonthDropdown
            scrollableMonthYearDropdown
            yearDropdownItemNumber={40}
          />

          {/* Expiry Date */}
          <DatePicker
            selected={expiryDate}
            onChange={(date) => setExpiryDate(date as Date | null)}
            inputProps={{
              label: tCommon('studentClassManagement.expiryDate'),
            }}
            placeholderText={t('studentRegistration.placeholders.selectDate')}
            minDate={issueDate || undefined}
            showYearDropdown
            scrollableYearDropdown
            showMonthDropdown
            scrollableMonthYearDropdown
            yearDropdownItemNumber={40}
          />

          {/* License Number */}
          <Input
            color="primary"
            label={t('studentRegistration.labels.licenseNumber')}
            placeholder={t(
              'studentRegistration.placeholders.enterLicenseNumber'
            )}
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            maxLength={50}
          />

          {/* Issuing Authority */}
          <Input
            color="primary"
            label={t('studentRegistration.labels.issuingAuthority')}
            placeholder={t(
              'studentRegistration.placeholders.enterIssuingAuthority'
            )}
            value={issuingAuthority}
            onChange={(e) => setIssuingAuthority(e.target.value)}
            maxLength={100}
          />

          {/* Restrictions */}
          <Textarea
            color="primary"
            label={tCommon('studentClassManagement.restrictions')}
            placeholder={tCommon(
              'studentClassManagement.restrictionsPlaceholder'
            )}
            value={restrictions}
            onChange={(e) => setRestrictions(e.target.value)}
            maxLength={200}
          />

          {/* Proof Document Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {tCommon('studentClassManagement.proofDocument')}
            </label>

            {/* Show existing proof file if available and no new file selected */}
            {license?.file_id && license?.file && !proofFile && (
              <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                <PiFileImage className="h-8 w-8 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-700">
                    {license.file.original_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {tCommon('studentClassManagement.uploadNewToReplace')}
                  </p>
                </div>
                <Button
                  variant="text"
                  size="sm"
                  onClick={handleViewExistingProof}
                  disabled={isViewingProof}
                  className="flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  {isViewingProof ? (
                    <Spinner size="sm" />
                  ) : (
                    <>
                      <PiDownload className="h-4 w-4" />
                      {tCommon('view')}
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* File input */}
            <FileInput
              color="primary"
              accept="image/*,application/pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setProofFile(file || null);
              }}
              placeholder={tCommon('studentClassManagement.selectProofFile')}
            />

            {/* Show selected file */}
            {proofFile && (
              <div className="flex items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 p-3">
                <PiFile className="h-6 w-6 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-700">
                    {proofFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(proofFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  variant="text"
                  size="sm"
                  className="text-red-500 hover:text-red-700"
                  onClick={() => setProofFile(null)}
                >
                  <PiX className="h-4 w-4" />
                </Button>
              </div>
            )}

            <p className="text-xs text-gray-500">
              {tCommon('studentClassManagement.proofDocumentHint')}
            </p>
          </div>

          {/* BF17 Checkbox */}
          <CheckboxComponent
            checked={isBf17}
            value={isBf17}
            className="ml-1"
            size="sm"
            onChange={setIsBf17}
            label={t('studentRegistration.labels.bf17License')}
          />
        </div>
      </SimpleBar>

      {/* Action Buttons */}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose} disabled={isLoading}>
          {tCommon('dialogs.buttons.cancel')}
        </Button>
        <Button
          color="primary"
          onClick={handleSubmit}
          isLoading={isLoading}
          disabled={isSubmitDisabled}
        >
          {isResubmit
            ? tCommon('studentClassManagement.resubmit')
            : isEditing
            ? tCommon('forms.buttons.save')
            : tCommon('forms.buttons.add')}
        </Button>
      </div>
    </div>
  );
}
