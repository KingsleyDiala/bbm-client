'use client';

import React, { useState } from 'react';
import { SignatureCanvasComponent } from '@/components/signature-canvas';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import studentApi from '@/data/api/fs-manager/students-api';
import type { TStudentDocument } from '@/types/document-templates';

interface DocumentSignatureModalProps {
  onClose: () => void;
  document: TStudentDocument;
  onSuccess?: () => void;
}

export default function DocumentSignatureModal({
  onClose,
  document,
  onSuccess,
}: DocumentSignatureModalProps) {
  const t = useTranslations('common');
  const [isLoading, setIsLoading] = useState(false);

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

      // Submit signature to API
      await studentApi.signDocument(document.id, signatureFile);

      // Show success message
      toast.success(t('signature.success_message'));

      // Call onSuccess callback to refetch documents
      onSuccess?.();

      // Close modal
      onClose();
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
