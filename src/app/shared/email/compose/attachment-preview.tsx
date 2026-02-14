'use client';

import { useMemo, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  PiFile,
  PiFilePdf,
  PiFileDoc,
  PiFileXls,
  PiFilePpt,
  PiFileZip,
  PiImage,
  PiFileText,
  PiX,
  PiDownloadSimple,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import prettyBytes from 'pretty-bytes';

/**
 * Attachment file type
 */
export interface EmailAttachment {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  /** Preview URL for images */
  previewUrl?: string;
  /** Upload progress (0-100), undefined if not uploading */
  uploadProgress?: number;
  /** Upload error */
  error?: string;
}

interface AttachmentPreviewProps {
  /** List of attachments */
  attachments: EmailAttachment[];
  /** Callback when attachment is removed */
  onRemove: (id: string) => void;
  /** Callback to retry failed upload */
  onRetry?: (id: string) => void;
  /** Callback to download attachment */
  onDownload?: (id: string) => void;
  /** Maximum size to display (shows "X more" if exceeded) */
  maxDisplay?: number;
  /** Show as compact list */
  compact?: boolean;
  /** CSS class name */
  className?: string;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Get icon for file type
 */
function getFileIcon(mimeType: string, fileName: string) {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  // Check by extension first for more accurate icons
  if (['pdf'].includes(extension)) {
    return PiFilePdf;
  }
  if (['doc', 'docx'].includes(extension)) {
    return PiFileDoc;
  }
  if (['xls', 'xlsx', 'csv'].includes(extension)) {
    return PiFileXls;
  }
  if (['ppt', 'pptx'].includes(extension)) {
    return PiFilePpt;
  }
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) {
    return PiFileZip;
  }
  if (['txt', 'md', 'rtf'].includes(extension)) {
    return PiFileText;
  }

  // Check by MIME type
  if (mimeType.startsWith('image/')) {
    return PiImage;
  }
  if (mimeType === 'application/pdf') {
    return PiFilePdf;
  }
  if (mimeType.includes('word') || mimeType.includes('document')) {
    return PiFileDoc;
  }
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
    return PiFileXls;
  }
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) {
    return PiFilePpt;
  }
  if (mimeType.includes('zip') || mimeType.includes('compressed')) {
    return PiFileZip;
  }
  if (mimeType.startsWith('text/')) {
    return PiFileText;
  }

  return PiFile;
}

/**
 * Get color classes for file type
 */
function getFileColor(mimeType: string, fileName: string): string {
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  if (['pdf'].includes(extension) || mimeType === 'application/pdf') {
    return 'bg-red-100 text-red-600';
  }
  if (['doc', 'docx'].includes(extension) || mimeType.includes('word')) {
    return 'bg-blue-100 text-blue-600';
  }
  if (
    ['xls', 'xlsx', 'csv'].includes(extension) ||
    mimeType.includes('excel')
  ) {
    return 'bg-green-100 text-green-600';
  }
  if (['ppt', 'pptx'].includes(extension) || mimeType.includes('powerpoint')) {
    return 'bg-orange-100 text-orange-600';
  }
  if (['zip', 'rar', '7z'].includes(extension) || mimeType.includes('zip')) {
    return 'bg-purple-100 text-purple-600';
  }
  if (mimeType.startsWith('image/')) {
    return 'bg-pink-100 text-pink-600';
  }

  return 'bg-gray-100 text-gray-600';
}

/**
 * Single attachment item
 */
const AttachmentItem = forwardRef<
  HTMLDivElement,
  {
    attachment: EmailAttachment;
    onRemove: () => void;
    onRetry?: () => void;
    onDownload?: () => void;
    compact?: boolean;
    disabled?: boolean;
  }
>(function AttachmentItem(
  { attachment, onRemove, onRetry, onDownload, compact = false, disabled = false },
  ref
) {
  const FileIcon = getFileIcon(attachment.type, attachment.name);
  const colorClasses = getFileColor(attachment.type, attachment.name);

  const isUploading =
    attachment.uploadProgress !== undefined && attachment.uploadProgress < 100;
  const hasError = Boolean(attachment.error);
  const isImage = attachment.type.startsWith('image/') && attachment.previewUrl;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, x: -10 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'group relative flex items-center gap-3 rounded-lg border bg-gray-0 p-3',
        hasError
          ? 'border-red-200 bg-red-50/50'
          : 'border-gray-200 hover:border-gray-300',
        compact && 'p-2',
        disabled && 'pointer-events-none opacity-50'
      )}
    >
      {/* File icon or image preview */}
      <div
        className={cn(
          'flex flex-shrink-0 items-center justify-center rounded-lg',
          compact ? 'h-8 w-8' : 'h-10 w-10',
          isImage && attachment.previewUrl ? '' : colorClasses
        )}
      >
        {isImage && attachment.previewUrl ? (
          <img
            src={attachment.previewUrl}
            alt={attachment.name}
            className={cn(
              'rounded-lg object-cover',
              compact ? 'h-8 w-8' : 'h-10 w-10'
            )}
          />
        ) : (
          <FileIcon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5')} />
        )}
      </div>

      {/* File info */}
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            'truncate font-medium text-gray-900',
            compact ? 'text-xs' : 'text-sm'
          )}
          title={attachment.name}
        >
          {attachment.name}
        </div>
        <div
          className={cn(
            'text-gray-500',
            compact ? 'text-[10px]' : 'text-xs',
            hasError && 'text-red-500'
          )}
        >
          {hasError ? (
            <span className="flex items-center gap-1">
              {attachment.error}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="font-medium text-red-600 underline hover:no-underline"
                >
                  Erneut versuchen
                </button>
              )}
            </span>
          ) : isUploading ? (
            <span>Hochladen... {attachment.uploadProgress}%</span>
          ) : (
            prettyBytes(attachment.size)
          )}
        </div>

        {/* Upload progress bar */}
        {isUploading && (
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-gray-200">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${attachment.uploadProgress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        className={cn(
          'flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100',
          isUploading && 'opacity-100'
        )}
      >
        {onDownload && !isUploading && !hasError && (
          <button
            type="button"
            onClick={onDownload}
            className={cn(
              'flex items-center justify-center rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700',
              compact && 'p-1'
            )}
            title="Herunterladen"
          >
            <PiDownloadSimple
              className={cn(compact ? 'h-3.5 w-3.5' : 'h-4 w-4')}
            />
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          className={cn(
            'flex items-center justify-center rounded-md p-1.5 text-gray-500 transition-colors hover:bg-red-100 hover:text-red-600',
            compact && 'p-1'
          )}
          title="Entfernen"
        >
          <PiX className={cn(compact ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
        </button>
      </div>
    </motion.div>
  );
});

/**
 * AttachmentPreview - Display and manage email attachments
 */
export function AttachmentPreview({
  attachments,
  onRemove,
  onRetry,
  onDownload,
  maxDisplay = 10,
  compact = false,
  className,
  disabled = false,
}: AttachmentPreviewProps) {
  const t = useTranslations('email.preview');

  // Calculate total size
  const totalSize = useMemo(() => {
    return attachments.reduce((acc, att) => acc + att.size, 0);
  }, [attachments]);

  // Limit displayed attachments
  const displayedAttachments = attachments.slice(0, maxDisplay);
  const hiddenCount = Math.max(0, attachments.length - maxDisplay);

  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className={cn('space-y-2', className)}>
      {/* Header with count and total size */}
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">
          {t('attachments')} ({attachments.length})
        </span>
        <span className="text-gray-500">{prettyBytes(totalSize)}</span>
      </div>

      {/* Attachment list */}
      <div className={cn('space-y-2', compact && 'space-y-1')}>
        <AnimatePresence mode="popLayout">
          {displayedAttachments.map((attachment) => (
            <AttachmentItem
              key={attachment.id}
              attachment={attachment}
              onRemove={() => onRemove(attachment.id)}
              onRetry={onRetry ? () => onRetry(attachment.id) : undefined}
              onDownload={
                onDownload ? () => onDownload(attachment.id) : undefined
              }
              compact={compact}
              disabled={disabled}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Show hidden count */}
      {hiddenCount > 0 && (
        <div className="text-center text-sm text-gray-500">
          +{hiddenCount} weitere Anhänge
        </div>
      )}
    </div>
  );
}

export default AttachmentPreview;
