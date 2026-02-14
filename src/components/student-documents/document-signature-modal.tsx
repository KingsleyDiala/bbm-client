'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { SignatureCanvasComponent } from '@/components/signature-canvas';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import type {
  TStudentDocument,
  SignatureType,
  DocumentSignatureStatusResponse,
} from '@/types/document-templates';
import type { TStudent } from 'store/fs-manager/types';
import SelectDropdown from '@/components/ui/select-dropdown';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { Loader } from '@/components/ui/loader';
import { Input } from 'rizzui';
import { IoClose } from 'react-icons/io5';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface DocumentSignatureModalProps {
  onClose: () => void;
  document: TStudentDocument;
  student: TStudent;
  /** Called after successful signing with the updated document data */
  onSuccess?: (signedDocument: TStudentDocument) => void;
}

export default function DocumentSignatureModal({
  onClose,
  document,
  student,
  onSuccess,
}: DocumentSignatureModalProps) {
  const t = useTranslations('common');
  const { showError } = useFeedbackModal();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [signatureStatus, setSignatureStatus] =
    useState<DocumentSignatureStatusResponse | null>(null);
  const [selectedSignatureType, setSelectedSignatureType] =
    useState<SignatureType | null>(null);
  const [signerName, setSignerName] = useState('');
  const [confirmedIdentity, setConfirmedIdentity] = useState(false);

  // Fetch signature status on mount
  useEffect(() => {
    const fetchSignatureStatus = async () => {
      try {
        setIsLoadingStatus(true);
        const response = await studentApi.getSignatureStatus(
          student.id,
          document.id
        );
        setSignatureStatus(response.data.data);
      } catch (error) {
        console.error('Error fetching signature status:', error);
        // Still allow signing if status fetch fails
        setSignatureStatus(null);
      } finally {
        setIsLoadingStatus(false);
      }
    };

    fetchSignatureStatus();
  }, [student.id, document.id]);

  // Get available signature options (only pending signatures)
  // Note: Driving school signature is NOT included - it's auto-embedded when student/guardian signs
  const signatureOptions = useMemo(() => {
    if (!signatureStatus) {
      // Fallback: show student and guardian signature types if status couldn't be fetched
      // Driving school is excluded as it's automatically embedded
      return [
        { value: 'student', name: t('signature.types.student') },
        { value: 'guardian1', name: t('signature.types.guardian1') },
        { value: 'guardian2', name: t('signature.types.guardian2') },
      ];
    }

    const options: { value: string; name: string; description?: string }[] = [];

    // Student signature - include student's full name as description
    if (signatureStatus.student.required && !signatureStatus.student.signed) {
      options.push({
        value: 'student',
        name: t('signature.types.student'),
        description: signatureStatus.student.signerName || undefined,
      });
    }

    // Guardian 1 signature
    if (
      signatureStatus.guardian1.required &&
      !signatureStatus.guardian1.signed
    ) {
      options.push({
        value: 'guardian1',
        name: t('signature.types.guardian1'),
        description: signatureStatus.guardian1.signerName || undefined,
      });
    }

    // Guardian 2 signature
    if (
      signatureStatus.guardian2.required &&
      !signatureStatus.guardian2.signed
    ) {
      options.push({
        value: 'guardian2',
        name: t('signature.types.guardian2'),
        description: signatureStatus.guardian2.signerName || undefined,
      });
    }

    return options;
  }, [signatureStatus, t]);

  // Auto-select first option if only one available
  useEffect(() => {
    if (signatureOptions.length === 1 && !selectedSignatureType) {
      setSelectedSignatureType(signatureOptions[0].value as SignatureType);
    }
  }, [signatureOptions, selectedSignatureType]);

  // Get confirmation text based on signature type
  // Note: drivingSchool is not included as it's auto-embedded
  const getConfirmationText = (type: SignatureType): string => {
    switch (type) {
      case 'student':
        return t('signature.confirmIdentity.student');
      case 'guardian1':
        return t('signature.confirmIdentity.guardian1');
      case 'guardian2':
        return t('signature.confirmIdentity.guardian2');
      default:
        return '';
    }
  };

  // Check if driving school signature is configured
  const isDrivingSchoolConfigured =
    signatureStatus?.drivingSchoolSignatureConfigured ?? false;

  // Check if signer name is required (for guardian signatures)
  const isSignerNameRequired =
    selectedSignatureType === 'guardian1' ||
    selectedSignatureType === 'guardian2';

  // Convert base64 data URL to File
  const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleSave = async (signatureDataURL: string) => {
    if (!selectedSignatureType) {
      showError(t('signature.selectTypePlaceholder'), { title: t('error') });
      return;
    }

    if (!confirmedIdentity) {
      showError(t('signature.confirmIdentity.required'), { title: t('error') });
      return;
    }

    if (isSignerNameRequired && !signerName.trim()) {
      showError(t('signature.signerNameRequired'), { title: t('error') });
      return;
    }

    try {
      setIsLoading(true);

      // Convert signature data URL to File
      const signatureFile = dataURLtoFile(
        signatureDataURL,
        `signature-${document.id}-${selectedSignatureType}.png`
      );

      // Submit signature to API with all required parameters
      const response = await studentApi.signDocument(
        student.id,
        document.id,
        signatureFile,
        selectedSignatureType,
        {
          signerName: isSignerNameRequired ? signerName.trim() : undefined,
          confirmedIdentity: true,
        }
      );

      // Get the signed document from response
      const signedDocument = response.data;

      // Show success message
      toast.success(t('signature.success_message'));

      // Invalidate student documents query to refetch data
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS, student.id],
      });

      // Call onSuccess callback with the signed document
      onSuccess?.(signedDocument);
    } catch (error: any) {
      console.error('Error signing document:', error);

      // Extract error message from API response
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('signature.error_message');

      showError(errorMessage, { title: t('error') });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (!isLoading) {
      onClose();
    }
  };

  // Show loader while fetching signature status
  if (isLoadingStatus) {
    return (
      <div className="flex min-h-[300px] items-center justify-center p-6">
        <Loader size="lg" />
      </div>
    );
  }

  // Show error if driving school signature is not configured
  if (!isDrivingSchoolConfigured) {
    return (
      <div className="relative p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label={t('close')}
        >
          <IoClose className="h-6 w-6" />
        </button>

        <h2 className="mb-4 pr-8 text-xl font-semibold">
          {t('signature.modal_title')}
        </h2>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="font-medium text-red-700">
            {t('signature.errors.drivingSchoolNotConfigured')}
          </p>
          <p className="mt-2 text-sm text-red-600">
            {t('signature.errors.drivingSchoolNotConfiguredDescription')}
          </p>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            {t('close')}
          </button>
        </div>
      </div>
    );
  }

  // Show message if all signatures are already collected
  if (signatureOptions.length === 0) {
    return (
      <div className="relative p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          aria-label={t('close')}
        >
          <IoClose className="h-6 w-6" />
        </button>

        <h2 className="mb-4 pr-8 text-xl font-semibold">
          {t('signature.modal_title')}
        </h2>
        <div className="rounded-lg bg-green-50 p-4 text-center">
          <p className="text-green-700">{t('signature.status.allCollected')}</p>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            {t('close')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative p-6">
      {/* Close button */}
      <button
        onClick={onClose}
        disabled={isLoading}
        className="absolute right-4 top-4 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={t('close')}
      >
        <IoClose className="h-6 w-6" />
      </button>

      <h2 className="mb-4 pr-8 text-xl font-semibold">
        {t('signature.modal_title')}
      </h2>

      <div className="mb-4">
        <p className="text-sm text-gray-600">
          {t('signature.modal_description')}
        </p>
        <p className="mt-2 text-sm font-medium">{document.document_name}</p>
      </div>

      {/* Signature Type Selector */}
      <div className="mb-4">
        <SelectDropdown
          name="signatureType"
          label={t('signature.selectType')}
          placeholder={t('signature.selectTypePlaceholder')}
          options={signatureOptions}
          value={selectedSignatureType || ''}
          onChange={(value) => {
            setSelectedSignatureType(value as SignatureType);
            setConfirmedIdentity(false); // Reset confirmation when type changes
            setSignerName(''); // Reset signer name when type changes
          }}
          returnType="string"
          variant="bordered"
        />
      </div>

      {/* Signer Name Input (for guardian signatures) */}
      {isSignerNameRequired && selectedSignatureType && (
        <div className="mb-4">
          <Input
            label={t('signature.signerName')}
            placeholder={t('signature.signerNamePlaceholder')}
            value={signerName}
            onChange={(e) => setSignerName(e.target.value)}
            color="primary"
            required
          />
        </div>
      )}

      {/* Identity Confirmation Checkbox */}
      {selectedSignatureType && (
        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <div className="flex items-start gap-3">
            <CheckboxComponent
              checked={confirmedIdentity}
              onChange={setConfirmedIdentity}
              className="mt-1"
            />
            <div className="flex-1">
              <p className="mb-1 font-medium text-gray-900">
                {t('signature.confirmIdentity.label')}
              </p>
              <p className="text-sm text-gray-600">
                {getConfirmationText(selectedSignatureType)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Signature Canvas */}
      {selectedSignatureType && confirmedIdentity && (
        <SignatureCanvasComponent
          onSave={handleSave}
          onCancel={handleCancel}
          isLoading={isLoading}
          saveLabel={t('signature.submit')}
          cancelLabel={t('cancel')}
          clearLabel={t('signature.clear')}
          errorMessage={t('signature.error_required')}
          width={700}
          height={170}
        />
      )}

      {/* Show prompt to confirm identity before showing signature canvas */}
      {selectedSignatureType && !confirmedIdentity && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <p className="text-gray-500">
            {t('signature.confirmIdentity.required')}
          </p>
        </div>
      )}

      {/* Show prompt to select signature type if not selected */}
      {!selectedSignatureType && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <p className="text-gray-500">
            {t('signature.selectTypePlaceholder')}
          </p>
        </div>
      )}
    </div>
  );
}
