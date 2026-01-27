'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ActionIcon } from '@/components/ui/action-icon';
import { Title } from '@/components/ui/text';
import { HiOutlineX, HiOutlineDownload } from 'react-icons/hi';
import { PiPenNib } from 'react-icons/pi';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslations } from 'next-intl';

interface DocumentViewerModalProps {
  onClose: () => void;
  documentUrl: string;
  documentName: string;
  mimeType?: string;
  onDownload?: () => void;
  onSign?: () => void;
  canBeSigned?: boolean;
  isLoading?: boolean;
  /** Callback to refresh the document URL (e.g., after signing) */
  onRefreshDocument?: () => Promise<string | null>;
  /** Callback to check if document can still be signed */
  checkCanBeSigned?: () => Promise<boolean>;
}

export default function DocumentViewerModal({
  onClose,
  documentUrl: initialDocumentUrl,
  documentName,
  mimeType = 'application/pdf',
  onDownload,
  onSign,
  canBeSigned: initialCanBeSigned = false,
  isLoading = false,
  onRefreshDocument,
  checkCanBeSigned,
}: DocumentViewerModalProps) {
  const [documentUrl, setDocumentUrl] = useState(initialDocumentUrl);
  const [canBeSigned, setCanBeSigned] = useState(initialCanBeSigned);

  // Update state when props change
  useEffect(() => {
    setDocumentUrl(initialDocumentUrl);
  }, [initialDocumentUrl]);

  useEffect(() => {
    setCanBeSigned(initialCanBeSigned);
  }, [initialCanBeSigned]);

  // Note: onRefreshDocument and checkCanBeSigned are available for future use
  // to implement document refresh after signing
  void onRefreshDocument;
  void checkCanBeSigned;

  const formsT = useTranslations('forms');
  const tCommon = useTranslations('common');
  const isPdf = mimeType?.includes('pdf');
  const isImage = mimeType?.includes('image');
  const isText = mimeType?.includes('text');

  const renderDocumentViewer = () => {
    if (isLoading) {
      return (
        <div className="flex h-full items-center justify-center">
          <Skeleton className="h-96 w-full" />
        </div>
      );
    }

    // Don't render iframe/img if documentUrl is empty or invalid
    if (!documentUrl) {
      return (
        <div className="flex h-96 flex-col items-center justify-center text-center">
          <div className="mb-4 text-gray-500">
            <svg
              className="mx-auto h-16 w-16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <p className="mb-4 text-gray-500">
            {formsT('documentViewer.documentNotAvailable')}
          </p>
        </div>
      );
    }

    if (isPdf) {
      return (
        <iframe
          src={documentUrl}
          className="h-full w-full border-0"
          title={documentName}
          style={{ minHeight: '70vh' }}
        />
      );
    }

    if (isImage) {
      return (
        <div className="flex h-full items-center justify-center bg-gray-50">
          <img
            src={documentUrl}
            alt={documentName}
            className="max-h-full max-w-full object-contain"
            style={{ maxHeight: '70vh' }}
          />
        </div>
      );
    }

    if (isText) {
      return (
        <iframe
          src={documentUrl}
          className="h-full w-full border-0 bg-white"
          title={documentName}
          style={{ minHeight: '70vh' }}
        />
      );
    }

    // Fallback for other file types
    return (
      <div className="flex h-96 flex-col items-center justify-center text-center">
        <div className="mb-4 text-gray-500">
          <svg
            className="mx-auto h-16 w-16"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <Title as="h4" className="mb-2 text-gray-700">
          {formsT('documentViewer.previewNotAvailable')}
        </Title>
        <p className="mb-4 text-gray-500">
          {formsT('documentViewer.previewNotAvailableDescription')}
        </p>
        {onDownload && (
          <Button onClick={onDownload} className="flex items-center gap-2">
            <HiOutlineDownload className="h-4 w-4" />
            {formsT('documentViewer.downloadFile')}
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-[90vh] w-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex-1">
          <Title as="h3" className="text-lg font-semibold text-gray-900">
            {documentName}
          </Title>
          <p className="mt-1 text-sm text-gray-500">
            {mimeType && `${formsT('documentViewer.fileType')} ${mimeType}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canBeSigned && onSign && (
            <Button
              variant="outline"
              onClick={onSign}
              className="flex items-center gap-2"
              size="sm"
            >
              <PiPenNib className="h-4 w-4" />
              {tCommon('signature.sign_document')}
            </Button>
          )}
          {onDownload && (
            <Button
              variant="outline"
              onClick={onDownload}
              className="flex items-center gap-2"
              size="sm"
            >
              <HiOutlineDownload className="h-4 w-4" />
              {formsT('documentViewer.download')}
            </Button>
          )}
          <ActionIcon variant="outline" onClick={onClose} className="h-8 w-8">
            <HiOutlineX className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {/* Document Viewer */}
      <div className="flex-1 overflow-hidden rounded-md">
        {renderDocumentViewer()}
      </div>
    </div>
  );
}

// Hook for easier usage with stacked modals
export function useDocumentViewer() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [documentData, setDocumentData] = React.useState<{
    url: string;
    name: string;
    mimeType?: string;
  } | null>(null);

  const openViewer = (url: string, name: string, mimeType?: string) => {
    setDocumentData({ url, name, mimeType });
    setIsOpen(true);
  };

  const closeViewer = () => {
    setIsOpen(false);
    setDocumentData(null);
  };

  return {
    isOpen,
    documentData,
    openViewer,
    closeViewer,
  };
}
