'use client';

import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import cn from '@/utils/class-names';
import { TEmailAttachment } from '@/data/api/email';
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
} from 'react-icons/pi';

export interface AttachmentCardProps {
  /** Attachment data */
  attachment: TEmailAttachment;
  /** Callback when download button is clicked */
  onDownload?: (attachment: TEmailAttachment) => void;
  /** Callback when attachment is clicked for preview */
  onPreview?: (attachment: TEmailAttachment) => void;
  /** Download button tooltip text */
  downloadTooltip?: string;
  /** Custom class name */
  className?: string;
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Get the appropriate icon for a file type
 */
export function getFileIcon(mimeType: string) {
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
export function getFileExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
}

/**
 * Check if mime type is an image
 */
export function isImageMimeType(mimeType: string): boolean {
  return mimeType.startsWith('image/');
}

/**
 * Check if mime type is a document (PDF, Word, Excel, PowerPoint, Text)
 */
export function isDocumentMimeType(mimeType: string): boolean {
  return (
    mimeType.includes('pdf') ||
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    mimeType.includes('msword') ||
    mimeType.includes('sheet') ||
    mimeType.includes('excel') ||
    mimeType.includes('spreadsheet') ||
    mimeType.includes('presentation') ||
    mimeType.includes('powerpoint') ||
    mimeType.startsWith('text/')
  );
}

export function AttachmentCard({
  attachment,
  onDownload,
  onPreview,
  downloadTooltip = 'Download',
  className,
}: AttachmentCardProps) {
  const extension = getFileExtension(attachment.filename);

  return (
    <div
      className={cn(
        'group flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-0 p-3 transition-colors',
        onPreview && 'cursor-pointer hover:border-gray-300 hover:bg-gray-50',
        className
      )}
      onClick={() => onPreview?.(attachment)}
    >
      {/* File icon */}
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
        {getFileIcon(attachment.mime_type)}
      </div>

      {/* File info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-gray-900">
          {attachment.filename}
        </p>
        <p className="text-xs text-gray-500">
          {extension && `${extension} • `}
          {formatFileSize(attachment.size)}
        </p>
      </div>

      {/* Download button */}
      {onDownload && (
        <Tooltip content={() => downloadTooltip} placement="left">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDownload(attachment);
            }}
            className="opacity-0 transition-opacity group-hover:opacity-100"
            aria-label={downloadTooltip}
          >
            <PiDownloadSimple className="h-4 w-4 text-gray-600 hover:text-gray-900" />
          </ActionIcon>
        </Tooltip>
      )}
    </div>
  );
}

export default AttachmentCard;
