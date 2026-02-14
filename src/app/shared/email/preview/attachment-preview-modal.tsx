'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from '@/components/ui/button';
import { Spinner } from '@heroui/react';
import { Title } from '@/components/ui/text';
import {
  PiDownloadSimple,
  PiFile,
  PiFilePdf,
  PiFileDoc,
  PiFileXls,
  PiFilePpt,
  PiFileZip,
  PiWarning,
  PiCaretLeft,
  PiCaretRight,
} from 'react-icons/pi';
import type { Attachment } from './email-attachments';

export interface AttachmentPreviewModalProps {
  /** The attachment to preview */
  attachment: Attachment;
  /** All attachments (for navigation) */
  attachments?: Attachment[];
  /** Callback to close the modal */
  onClose: () => void;
  /** Callback to download the attachment */
  onDownload?: (attachment: Attachment) => void;
  /** Callback to navigate to another attachment */
  onNavigate?: (attachment: Attachment) => void;
  /** Function to get the download URL for an attachment */
  getDownloadUrl?: (attachmentId: string) => Promise<string>;
}

type PreviewType = 'pdf' | 'video' | 'audio' | 'text' | 'unsupported';

/**
 * Determine the preview type based on MIME type (excluding images - they use lightbox)
 */
function getPreviewType(mimeType: string): PreviewType {
  if (mimeType === 'application/pdf') {
    return 'pdf';
  }
  if (mimeType.startsWith('video/')) {
    return 'video';
  }
  if (mimeType.startsWith('audio/')) {
    return 'audio';
  }
  if (
    mimeType.startsWith('text/') ||
    mimeType === 'application/json' ||
    mimeType === 'application/xml' ||
    mimeType === 'application/javascript'
  ) {
    return 'text';
  }
  return 'unsupported';
}

/**
 * Get icon for unsupported file types
 */
function getUnsupportedIcon(mimeType: string) {
  const iconClass = 'h-16 w-16 text-gray-400';

  if (mimeType.includes('pdf')) {
    return <PiFilePdf className={iconClass} />;
  }
  if (mimeType.includes('word') || mimeType.includes('document')) {
    return <PiFileDoc className={iconClass} />;
  }
  if (mimeType.includes('sheet') || mimeType.includes('excel')) {
    return <PiFileXls className={iconClass} />;
  }
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
    return <PiFilePpt className={iconClass} />;
  }
  if (mimeType.includes('zip') || mimeType.includes('compressed')) {
    return <PiFileZip className={iconClass} />;
  }
  return <PiFile className={iconClass} />;
}

/**
 * Format file size
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * PDF Preview Component
 */
function PdfPreview({ url }: { url: string }) {
  return (
    <iframe
      src={`${url}#toolbar=1&navpanes=0`}
      className="h-[70vh] w-full rounded-lg border-0 bg-gray-100"
      title="PDF Preview"
    />
  );
}

/**
 * Video Preview Component
 */
function VideoPreview({ url, mimeType }: { url: string; mimeType: string }) {
  const t = useTranslations('email');
  return (
    <video
      controls
      autoPlay={false}
      className="max-h-[70vh] max-w-full rounded-lg"
      preload="metadata"
    >
      <source src={url} type={mimeType} />
      {t('attachments.videoNotSupported')}
    </video>
  );
}

/**
 * Audio Preview Component
 */
function AudioPreview({
  url,
  mimeType,
  filename,
}: {
  url: string;
  mimeType: string;
  filename: string;
}) {
  const t = useTranslations('email');
  return (
    <div className="flex flex-col items-center gap-4 rounded-lg bg-gray-100 p-8">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
        <svg
          className="h-12 w-12 text-primary"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
          />
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-900">{filename}</p>
      <audio controls className="w-full max-w-md" preload="metadata">
        <source src={url} type={mimeType} />
        {t('attachments.audioNotSupported')}
      </audio>
    </div>
  );
}

/**
 * Text Preview Component
 */
function TextPreview({ url }: { url: string }) {
  const t = useTranslations('email');
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const fileTooLargeMessage = t('attachments.fileTooLarge');

  useEffect(() => {
    setIsLoading(true);
    setError(false);

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.text();
      })
      .then((text) => {
        // Limit text display to prevent performance issues
        if (text.length > 100000) {
          setContent(text.slice(0, 100000) + `\n\n... (${fileTooLargeMessage})`);
        } else {
          setContent(text);
        }
        setIsLoading(false);
      })
      .catch(() => {
        setError(true);
        setIsLoading(false);
      });
  }, [url, fileTooLargeMessage]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner color="primary" size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <PiWarning className="mb-2 h-12 w-12 text-red-500" />
        <p className="text-gray-600">{t('attachments.loadError')}</p>
      </div>
    );
  }

  return (
    <div className="max-h-[70vh] overflow-auto rounded-lg bg-gray-900 p-4">
      <pre className="whitespace-pre-wrap break-words font-mono text-sm text-gray-100">
        {content}
      </pre>
    </div>
  );
}

/**
 * Unsupported File Preview Component
 */
function UnsupportedPreview({
  attachment,
  onDownload,
}: {
  attachment: Attachment;
  onDownload?: () => void;
}) {
  const t = useTranslations('email');

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg bg-gray-100 p-12 text-center">
      {getUnsupportedIcon(attachment.mimeType)}
      <div>
        <p className="text-lg font-medium text-gray-900">{attachment.filename}</p>
        <p className="text-sm text-gray-600">{formatFileSize(attachment.size)}</p>
      </div>
      <p className="max-w-sm text-sm text-gray-500">
        {t('attachments.previewNotSupported')}
      </p>
      <Button variant="solid" color="primary" onClick={onDownload}>
        <PiDownloadSimple className="me-2 h-4 w-4" />
        {t('attachments.downloadToView')}
      </Button>
    </div>
  );
}

/**
 * Attachment Preview Modal Content
 *
 * This component is designed to be used with useStackedModal.
 * For images, use ImageLightbox instead.
 */
export function AttachmentPreviewModal({
  attachment,
  attachments = [],
  onClose: _onClose,
  onDownload,
  onNavigate,
  getDownloadUrl,
}: AttachmentPreviewModalProps) {
  // Note: onClose is handled by the stacked modal system, not used directly here
  const t = useTranslations('email');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);
  const [urlError, setUrlError] = useState(false);

  // Find current attachment index for navigation
  const currentIndex = useMemo(() => {
    if (!attachment || attachments.length === 0) return -1;
    return attachments.findIndex((a) => a.id === attachment.id);
  }, [attachment, attachments]);

  const hasMultiple = attachments.length > 1;
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < attachments.length - 1;

  // Load preview URL when attachment changes
  useEffect(() => {
    if (!attachment) {
      setPreviewUrl(null);
      return;
    }

    // If attachment has a direct URL, use it
    if (attachment.url) {
      setPreviewUrl(attachment.url);
      return;
    }

    // Otherwise, fetch the download URL
    if (getDownloadUrl) {
      setIsLoadingUrl(true);
      setUrlError(false);

      getDownloadUrl(attachment.id)
        .then((url) => {
          setPreviewUrl(url);
          setIsLoadingUrl(false);
        })
        .catch(() => {
          setUrlError(true);
          setIsLoadingUrl(false);
        });
    }
  }, [attachment, getDownloadUrl]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && canGoPrev) {
        onNavigate?.(attachments[currentIndex - 1]);
      } else if (e.key === 'ArrowRight' && canGoNext) {
        onNavigate?.(attachments[currentIndex + 1]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canGoPrev, canGoNext, currentIndex, attachments, onNavigate]);

  const handleDownload = useCallback(() => {
    if (attachment) {
      onDownload?.(attachment);
    }
  }, [attachment, onDownload]);

  const handlePrev = useCallback(() => {
    if (canGoPrev) {
      onNavigate?.(attachments[currentIndex - 1]);
    }
  }, [canGoPrev, currentIndex, attachments, onNavigate]);

  const handleNext = useCallback(() => {
    if (canGoNext) {
      onNavigate?.(attachments[currentIndex + 1]);
    }
  }, [canGoNext, currentIndex, attachments, onNavigate]);

  const previewType = getPreviewType(attachment.mimeType);

  const renderPreview = () => {
    if (isLoadingUrl) {
      return (
        <div className="flex h-64 items-center justify-center">
          <Spinner color="primary" size="lg" />
        </div>
      );
    }

    if (urlError || !previewUrl) {
      return (
        <UnsupportedPreview attachment={attachment} onDownload={handleDownload} />
      );
    }

    switch (previewType) {
      case 'pdf':
        return <PdfPreview url={previewUrl} />;
      case 'video':
        return <VideoPreview url={previewUrl} mimeType={attachment.mimeType} />;
      case 'audio':
        return (
          <AudioPreview
            url={previewUrl}
            mimeType={attachment.mimeType}
            filename={attachment.filename}
          />
        );
      case 'text':
        return <TextPreview url={previewUrl} />;
      default:
        return (
          <UnsupportedPreview attachment={attachment} onDownload={handleDownload} />
        );
    }
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="min-w-0 flex-1">
          <Title as="h3" className="truncate text-base font-semibold">
            {attachment.filename}
          </Title>
          <p className="text-sm text-gray-500">
            {formatFileSize(attachment.size)}
            {hasMultiple && ` • ${currentIndex + 1} / ${attachments.length}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Navigation (for multiple attachments) */}
          {hasMultiple && (
            <>
              <ActionIcon
                variant="outline"
                size="sm"
                onClick={handlePrev}
                disabled={!canGoPrev}
                aria-label={t('attachments.previous')}
              >
                <PiCaretLeft className="h-4 w-4" />
              </ActionIcon>
              <ActionIcon
                variant="outline"
                size="sm"
                onClick={handleNext}
                disabled={!canGoNext}
                aria-label={t('attachments.next')}
              >
                <PiCaretRight className="h-4 w-4" />
              </ActionIcon>
            </>
          )}

          {/* Download */}
          <ActionIcon
            variant="outline"
            size="sm"
            onClick={handleDownload}
            aria-label={t('attachments.download')}
          >
            <PiDownloadSimple className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {/* Preview content */}
      <div className="flex items-center justify-center rounded-lg bg-gray-50 p-4">
        {renderPreview()}
      </div>
    </div>
  );
}

export default AttachmentPreviewModal;
