'use client';

import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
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
} from 'react-icons/pi';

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
  /** Callback when attachment is clicked for preview */
  onPreview?: (attachment: Attachment) => void;
  /** Custom class name */
  className?: string;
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
}: {
  attachment: Attachment;
  onDownload?: (attachment: Attachment) => void;
  onPreview?: (attachment: Attachment) => void;
}) {
  const extension = getFileExtension(attachment.filename);

  return (
    <div
      className={cn(
        'group flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-0 p-3 transition-colors',
        onPreview && 'cursor-pointer hover:border-gray-300 hover:bg-gray-50'
      )}
      onClick={() => onPreview?.(attachment)}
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
        <p className="text-xs text-gray-500">
          {extension && `${extension} • `}
          {formatFileSize(attachment.size)}
        </p>
      </div>

      {/* Download button */}
      <Tooltip content={() => 'Herunterladen'} placement="left">
        <ActionIcon
          variant="text"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onDownload?.(attachment);
          }}
          className="opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Herunterladen"
        >
          <PiDownloadSimple className="h-4 w-4 text-gray-600 hover:text-gray-900" />
        </ActionIcon>
      </Tooltip>
    </div>
  );
}

export function EmailAttachments({
  attachments,
  onDownload,
  onPreview,
  className,
}: EmailAttachmentsProps) {
  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <div className={cn('border-t border-gray-200 px-6 py-4', className)}>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">
          Anhange ({attachments.length})
        </h4>
        {attachments.length > 1 && (
          <button
            type="button"
            onClick={() => attachments.forEach((a) => onDownload?.(a))}
            className="text-sm text-primary hover:text-primary/80 hover:underline"
          >
            Alle herunterladen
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
            onPreview={onPreview}
          />
        ))}
      </div>
    </div>
  );
}

export default EmailAttachments;
