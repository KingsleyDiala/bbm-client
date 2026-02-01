'use client';

import { useState, useEffect } from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';
import filesApi from '@/data/api/fs-manager/files-api';
import FilePreviewModal from '@/app/shared/file/manager/file-list/file-preview-modal';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface ProofDocumentViewerProps {
  fileId: string;
  file: {
    original_name: string;
    type: string;
  };
}

export default function ProofDocumentViewer({
  fileId,
  file,
}: ProofDocumentViewerProps) {
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSignedUrl = async () => {
      try {
        const signedUrl = await filesApi.viewFile(fileId);
        setPreviewUrl(signedUrl);
      } catch (error) {
        console.error('Failed to load proof document:', error);
        showError(t('studentClassManagement.errors.failedToLoadFile'), {
          title: t('error'),
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchSignedUrl();
  }, [fileId, t, showError]);

  return (
    <FilePreviewModal
      file={file}
      previewUrl={previewUrl}
      isLoading={isLoading}
    />
  );
}
