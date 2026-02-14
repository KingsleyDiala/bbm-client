'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import cn from '@/utils/class-names';
import {
  PiDownloadSimple,
  PiFile,
  PiFilePdf,
  PiFileDoc,
  PiFileXls,
  PiFilePpt,
  PiFileImage,
  PiFileZip,
  PiFileText,
  PiFileVideo,
  PiFileAudio,
  PiEye,
} from 'react-icons/pi';
import { ImageLightbox } from './image-lightbox';
import { AttachmentPreviewModal } from './attachment-preview-modal';

export interface Attachment {
  id: string;
  filename: string;
  size: number;
  mimeType: string;
  url?: string;
}

export interface EmailAttachmentsProps {
  /** List of attachments */
  attachments: Attachment[];
  /** Callback when download button is clicked */
  onDownload?: (attachment: Attachment) => void;
  /** Callback when attachment is clicked for preview (external handler) */
  onPreview?: (attachment: Attachment) => void;
  /** Function to get download URL for an attachment (for preview) */
  getDownloadUrl?: (attachmentId: string) => Promise<string>;
  /** Custom class name */
  className?: string;
}

/**
 * Check if an attachment is an image
 */
function isImage(mimeType: string): boolean {
  return mimeType.startsWith('image/');
}

/**
 * Check if an attachment can be previewed
 */
function canPreview(mimeType: string): boolean {
  return (
    mimeType.startsWith('image/') ||
    mimeType === 'application/pdf' ||
    mimeType.startsWith('video/') ||
    mimeType.startsWith('audio/') ||
    mimeType.startsWith('text/') ||
    mimeType === 'application/json' ||
    mimeType === 'application/xml' ||
    mimeType === 'application/javascript'
  );
}

/**
 * Format file size in human-readable format
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Get the appropriate icon for a file type
 */
function getFileIcon(mimeType: string) {
  const iconClass = 'h-6 w-6';

  if (mimeType.includes('pdf')) {
    return <PiFilePdf className={cn(iconClass, 'text-red-500')} />;
  }
  if (
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    mimeType.includes('msword')
  ) {
    return <PiFileDoc className={cn(iconClass, 'text-blue-500')} />;
  }
  if (
    mimeType.includes('sheet') ||
    mimeType.includes('excel') ||
    mimeType.includes('spreadsheet')
  ) {
    return <PiFileXls className={cn(iconClass, 'text-green-500')} />;
  }
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
    return <PiFilePpt className={cn(iconClass, 'text-orange-500')} />;
  }
  if (mimeType.startsWith('image/')) {
    return <PiFileImage className={cn(iconClass, 'text-purple-500')} />;
  }
  if (mimeType.includes('zip') || mimeType.includes('compressed')) {
    return <PiFileZip className={cn(iconClass, 'text-yellow-600')} />;
  }
  if (mimeType.startsWith('video/')) {
    return <PiFileVideo className={cn(iconClass, 'text-pink-500')} />;
  }
  if (mimeType.startsWith('audio/')) {
    return <PiFileAudio className={cn(iconClass, 'text-teal-500')} />;
  }
  if (mimeType.startsWith('text/')) {
    return <PiFileText className={cn(iconClass, 'text-gray-500')} />;
  }

  return <PiFile className={cn(iconClass, 'text-gray-500')} />;
}

/**
 * Get file extension from filename
 */
function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
}

function AttachmentCard({
  attachment,
  onDownload,
  onPreview,
  isPreviewable,
}: {
  attachment: Attachment;
  onDownload?: (attachment: Attachment) => void;
  onPreview?: (attachment: Attachment) => void;
  isPreviewable: boolean;
}) {
  const t = useTranslations('email');
  const extension = getFileExtension(attachment.filename);

  return (
    <div
      className={cn(
        'group flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-0 p-3 transition-colors',
        isPreviewable && 'cursor-pointer hover:border-primary/50 hover:bg-primary/5'
      )}
      onClick={() => isPreviewable && onPreview?.(attachment)}
    >
      {/* File icon */}
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
        {getFileIcon(attachment.mimeType)}
      </div>

      {/* File info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">
          {attachment.filename}
        </p>
        <p className="text-xs text-gray-600">
          {extension && `${extension} • `}
          {formatFileSize(attachment.size)}
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-1">
        {/* Preview button (for previewable types) */}
        {isPreviewable && (
          <Tooltip content={() => t('attachments.preview')} placement="top">
            <ActionIcon
              variant="text"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onPreview?.(attachment);
              }}
              className="opacity-0 transition-opacity group-hover:opacity-100"
              aria-label={t('attachments.preview')}
            >
              <PiEye className="h-4 w-4 text-gray-600 hover:text-primary" />
            </ActionIcon>
          </Tooltip>
        )}

        {/* Download button */}
        <Tooltip content={() => t('attachments.download')} placement="top">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDownload?.(attachment);
            }}
            className="opacity-0 transition-opacity group-hover:opacity-100"
            aria-label={t('attachments.download')}
          >
            <PiDownloadSimple className="h-4 w-4 text-gray-600 hover:text-gray-900" />
          </ActionIcon>
        </Tooltip>
      </div>
    </div>
  );
}

export function EmailAttachments({
  attachments,
  onDownload,
  onPreview,
  getDownloadUrl,
  className,
}: EmailAttachmentsProps) {
  const t = useTranslations('email');
  const { openModal, closeModal } = useStackedModal();

  // State for image lightbox
  const [lightboxImage, setLightboxImage] = useState<Attachment | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Filter image attachments for lightbox navigation
  const imageAttachments = useMemo(
    () => attachments.filter((a) => isImage(a.mimeType)),
    [attachments]
  );

  // Filter non-image attachments for modal navigation
  const nonImageAttachments = useMemo(
    () => attachments.filter((a) => !isImage(a.mimeType) && canPreview(a.mimeType)),
    [attachments]
  );

  const handleOpenPreview = useCallback(
    (attachment: Attachment) => {
      // If external preview handler is provided, use it
      if (onPreview) {
        onPreview(attachment);
        return;
      }

      // For images, use the lightbox
      if (isImage(attachment.mimeType)) {
        setLightboxImage(attachment);
        setIsLightboxOpen(true);
        return;
      }

      // For other previewable types, use stacked modal
      if (canPreview(attachment.mimeType)) {
        openModal(
          <AttachmentPreviewModal
            attachment={attachment}
            attachments={nonImageAttachments}
            onClose={closeModal}
            onDownload={onDownload}
            onNavigate={(newAttachment) => {
              // Close current modal and open new one
              closeModal();
              setTimeout(() => {
                openModal(
                  <AttachmentPreviewModal
                    attachment={newAttachment}
                    attachments={nonImageAttachments}
                    onClose={closeModal}
                    onDownload={onDownload}
                    getDownloadUrl={getDownloadUrl}
                  />,
                  { size: 'xl' }
                );
              }, 100);
            }}
            getDownloadUrl={getDownloadUrl}
          />,
          { size: 'xl' }
        );
      }
    },
    [onPreview, openModal, closeModal, onDownload, getDownloadUrl, nonImageAttachments]
  );

  const handleCloseLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    setTimeout(() => setLightboxImage(null), 200);
  }, []);

  const handleNavigateLightbox = useCallback((attachment: Attachment) => {
    setLightboxImage(attachment);
  }, []);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <>
      <div className={cn('border-t border-gray-200 px-6 py-4', className)}>
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-900">
            {t('attachments.title', { count: attachments.length })}
          </h4>
          {attachments.length > 1 && (
            <button
              type="button"
              onClick={() => attachments.forEach((a) => onDownload?.(a))}
              className="text-sm text-primary hover:text-primary/80 hover:underline"
            >
              {t('attachments.downloadAll')}
            </button>
          )}
        </div>

        {/* Attachment grid */}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {attachments.map((attachment) => (
            <AttachmentCard
              key={attachment.id}
              attachment={attachment}
              onDownload={onDownload}
              onPreview={handleOpenPreview}
              isPreviewable={canPreview(attachment.mimeType)}
            />
          ))}
        </div>
      </div>

      {/* Image Lightbox (only render if no external handler) */}
      {!onPreview && (
        <ImageLightbox
          image={lightboxImage}
          images={imageAttachments}
          isOpen={isLightboxOpen}
          onClose={handleCloseLightbox}
          onDownload={onDownload}
          onNavigate={handleNavigateLightbox}
          getDownloadUrl={getDownloadUrl}
        />
      )}
    </>
  );
}

export default EmailAttachments;
