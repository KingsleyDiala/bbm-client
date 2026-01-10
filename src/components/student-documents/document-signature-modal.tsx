'use client';

import React, { useState } from 'react';
import { SignatureCanvasComponent } from '@/components/signature-canvas';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import studentApi from '@/data/api/fs-manager/students-api';
import type { TStudentDocument } from '@/types/document-templates';
import type { TStudent } from 'store/fs-manager/types';
import { DateFormatUtils } from '@/utils/translation-helpers';

interface DocumentSignatureModalProps {
  onClose: () => void;
  document: TStudentDocument;
  student: TStudent;
  onSuccess?: () => void;
}

export default function DocumentSignatureModal({
  onClose,
  document,
  student,
  onSuccess,
}: DocumentSignatureModalProps) {
  const t = useTranslations('common');
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  // Determine signature type based on student age
  const getSignatureType = (): 'student' | 'guardian' => {
    if (!student.birthday) {
      // Default to guardian if birthday is not available
      return 'guardian';
    }

    const age = DateFormatUtils.calculateAge(student.birthday);
    // If student is under 18, require guardian signature
    return age < 18 ? 'guardian' : 'student';
  };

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
    try {
      setIsLoading(true);

      // Convert signature data URL to File
      const signatureFile = dataURLtoFile(
        signatureDataURL,
        `signature-${document.id}.png`
      );

      // Determine signature type based on student age
      const signatureType = getSignatureType();

      // Submit signature to API with studentId, documentId, and signatureType
      await studentApi.signDocument(
        student.id,
        document.id,
        signatureFile,
        signatureType
      );

      // Show success message
      toast.success(t('signature.success_message'));

      // Invalidate student documents query to refetch data
      await queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.STUDENT_DOCUMENTS, student.id],
      });

      // Call onSuccess callback to close modal
      onSuccess?.();

      // Note: Modal closing is handled by onSuccess callback in parent
    } catch (error: any) {
      console.error('Error signing document:', error);

      // Extract error message from API response
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        t('signature.error_message');

      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <div className="p-6">
      <h2 className="mb-4 text-xl font-semibold">
        {t('signature.modal_title')}
      </h2>

      <div className="mb-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('signature.modal_description')}
        </p>
        <p className="mt-2 text-sm font-medium">{document.document_name}</p>
      </div>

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
    </div>
  );
}
