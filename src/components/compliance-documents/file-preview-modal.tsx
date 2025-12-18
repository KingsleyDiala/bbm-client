'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Loader } from '@/components/ui/loader';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  PiX,
  PiDownloadSimple,
  PiArrowsOut,
  PiFilePdf,
  PiImage,
  PiFile,
} from 'react-icons/pi';
import { uploadApi } from '@/data/api/upload-api';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { useTranslations } from 'next-intl';
import prettyBytes from 'pretty-bytes';

interface FilePreviewModalProps {
  file: TFile;
  onClose: () => void;
}

export default function FilePreviewModal({
  file,
  onClose,
}: FilePreviewModalProps) {
  const t = useTranslations('compliance');
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [pdfDataUrl, setPdfDataUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchedRef = useRef(false);

  // Determine file type from MIME type or file extension
  const getFileType = useCallback(() => {
    const mimeType = file.type?.toLowerCase() || '';
    const fileName = (file.original_name || file.file_name || '').toLowerCase();
    const extension = fileName.split('.').pop() || '';

    // Check MIME type first
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType === 'application/pdf') return 'pdf';

    // Fallback to file extension
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];
    if (imageExtensions.includes(extension)) return 'image';
    if (extension === 'pdf') return 'pdf';

    return 'other';
  }, [file.type, file.original_name, file.file_name]);

  const fileType = getFileType();
  const isImage = fileType === 'image';
  const isPdf = fileType === 'pdf';

  useEffect(() => {
    // Prevent double-fetching in React Strict Mode
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    async function loadPreview() {
      setIsLoading(true);
      setError(null);
      try {
        // Get signed URL
        const response = await uploadApi.signedUrl(file.id);
        const url = response.data?.download_url;

        if (!url) {
          setError(t('preview.loadError'));
          return;
        }

        setSignedUrl(url);

        // For PDFs, fetch the content and convert to base64 data URL
        // This allows embedding in iframe and bypasses Content-Disposition issues
        if (isPdf) {
          try {
            const fileResponse = await fetch(url);
            const blob = await fileResponse.blob();
            const reader = new FileReader();
            reader.onloadend = () => {
              setPdfDataUrl(reader.result as string);
            };
            reader.readAsDataURL(blob);
          } catch (fetchErr) {
            console.error('Failed to fetch PDF for embedding:', fetchErr);
            // PDF will still be viewable via "Open in new tab"
          }
        }
      } catch (err) {
        console.error('Failed to load file preview:', err);
        setError(t('preview.loadError'));
      } finally {
        setIsLoading(false);
      }
    }
    loadPreview();
  }, [file.id, isPdf]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDownload = () => {
    if (signedUrl) {
      // Open in new tab - the browser will handle the download
      window.open(signedUrl, '_blank');
    }
  };

  const handleOpenExternal = () => {
    if (signedUrl) {
      window.open(signedUrl, '_blank');
    }
  };

  const getFileIcon = () => {
    if (isImage) return <PiImage className="h-12 w-12 text-blue-500" />;
    if (isPdf) return <PiFilePdf className="h-12 w-12 text-red-500" />;
    return <PiFile className="h-12 w-12 text-gray-500" />;
  };

  return (
    <div className="flex h-full max-h-[70vh] flex-col sm:max-h-[80vh] md:max-h-[90vh]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 py-4 dark:border-gray-700">
        <div className="flex items-center gap-3">
          {getFileIcon()}
          <div>
            <Title as="h4" className="text-base font-semibold">
              {file.original_name || file.file_name}
            </Title>
            <Text className="text-xs text-gray-500">
              {file.type} • {prettyBytes(file.size || 0)}
            </Text>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {signedUrl && (
            <>
              <ActionIcon
                size="sm"
                variant="outline"
                onClick={handleDownload}
                title={t('preview.download')}
              >
                <PiDownloadSimple className="h-4 w-4" />
              </ActionIcon>
              <ActionIcon
                size="sm"
                variant="outline"
                onClick={handleOpenExternal}
                title={t('preview.openExternal')}
              >
                <PiArrowsOut className="h-4 w-4" />
              </ActionIcon>
            </>
          )}
          <ActionIcon size="sm" variant="outline" onClick={onClose}>
            <PiX className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto rounded-lg bg-gray-50 dark:bg-gray-900">
        {isLoading ? (
          <div className="flex h-full min-h-[300px] items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : error ? (
          <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 text-gray-500">
            {getFileIcon()}
            <Text>{error}</Text>
            <Button variant="outline" size="sm" onClick={onClose}>
              {t('preview.close')}
            </Button>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg">
            {isImage && signedUrl ? (
              <img
                src={signedUrl}
                alt={file.original_name || 'Preview'}
                className="max-h-full max-w-full rounded-lg object-contain shadow-lg"
              />
            ) : isPdf && pdfDataUrl ? (
              <iframe
                src={pdfDataUrl}
                className="h-full min-h-[50vh] w-full rounded-lg border-0 bg-white shadow-lg sm:min-h-[60vh] md:min-h-[70vh]"
                title={file.original_name || 'PDF Preview'}
              />
            ) : isPdf && signedUrl ? (
              <div className="flex flex-col items-center gap-6 rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
                <PiFilePdf className="h-20 w-20 text-red-500" />
                <div className="text-center">
                  <Title as="h4" className="mb-2 text-lg font-semibold">
                    {file.original_name || file.file_name}
                  </Title>
                  <Text className="text-gray-500">
                    {prettyBytes(file.size || 0)}
                  </Text>
                </div>
                <Button
                  variant="solid"
                  color="primary"
                  onClick={handleOpenExternal}
                >
                  <PiArrowsOut className="mr-2 h-4 w-4" />
                  {t('preview.openExternal')}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-lg bg-white p-8 shadow-lg dark:bg-gray-800">
                {getFileIcon()}
                <Text className="text-center text-gray-600 dark:text-gray-400">
                  {t('preview.noPreview')}
                </Text>
                <Button variant="solid" size="sm" onClick={handleDownload}>
                  <PiDownloadSimple className="mr-2 h-4 w-4" />
                  {t('preview.download')}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
