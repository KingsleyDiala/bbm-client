'use client';

import React, { useState, useEffect } from 'react';
import Spinner from '@/components/ui/spinner';
import { useCommonTranslation } from '@/hooks/use-translation';

interface FilePreviewModalProps {
  file: {
    original_name: string;
    type: string;
  };
  previewUrl?: string;
  isHeic?: boolean;
  isLoading?: boolean;
}

const officeMimeTypes = [
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
  'application/msword', // .doc
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
  'application/vnd.ms-excel', // .xls
  'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
  'application/vnd.ms-powerpoint', // .ppt
];

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  previewUrl = '',
  isHeic,
  isLoading = false,
}) => {
  const { t } = useCommonTranslation();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoading) setLoading(true);
  }, [isLoading]);

  const handleLoad = () => setLoading(false);
  const handleError = () => setLoading(false);

  // Office preview via Microsoft Office Online Viewer
  const isOffice = officeMimeTypes.includes(file.type);
  const officeViewerUrl = isOffice
    ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
        previewUrl
      )}`
    : '';

  // Don't render if previewUrl is missing
  if (!previewUrl) {
    return (
      <div className="flex h-fit min-h-[300px] flex-col items-center justify-center">
        <p className="text-gray-500">{t('fileManager.noPreviewAvailable')}</p>
      </div>
    );
  }

  return (
    <div className="flex h-fit min-h-[300px] flex-col items-center justify-center">
      {(loading || isLoading) && (
        <div className="absolute z-10 flex h-[70vh] w-full items-center justify-center">
          <Spinner title={t('loadingStates.loading')} size="xl" />
        </div>
      )}
      {file.type.startsWith('image/') || isHeic ? (
        <img
          src={previewUrl}
          alt={file.original_name}
          className="max-h-[80vh] max-w-full rounded-lg"
          onLoad={handleLoad}
          onError={handleError}
          style={loading || isLoading ? { visibility: 'hidden' } : {}}
        />
      ) : file.type === 'application/pdf' ? (
        <iframe
          src={previewUrl}
          title={file.original_name}
          className="min-h-[70vh] w-full rounded-lg"
          onLoad={handleLoad}
          style={loading || isLoading ? { visibility: 'hidden' } : {}}
        />
      ) : isOffice ? (
        <iframe
          src={officeViewerUrl}
          title={file.original_name}
          className="min-h-[70vh] w-full rounded-lg"
          onLoad={handleLoad}
          style={loading || isLoading ? { visibility: 'hidden' } : {}}
        />
      ) : null}
      {!loading && !isLoading && (
        <div className="mt-4 text-center text-gray-600">
          {file.original_name}
        </div>
      )}
    </div>
  );
};

export default FilePreviewModal;
