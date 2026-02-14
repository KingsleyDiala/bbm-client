'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Text } from 'rizzui';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import { ActionIcon } from '@/components/ui/action-icon';
import { TEmailAttachment } from '@/data/api/email';
import { useEmails } from '@/hooks/api/use-emails';
import {
  AttachmentCard,
  isImageMimeType,
  isDocumentMimeType,
} from './attachment-card';
import {
  PiX,
  PiFolderOpen,
  PiImage,
  PiFileText,
  PiFunnelSimple,
} from 'react-icons/pi';

// Filter types for attachments
type AttachmentFilterType = 'all' | 'images' | 'documents';

interface AttachmentsModalProps {
  /** Callback when modal is closed */
  onClose: () => void;
  /** Optional: filter by email ID to show only attachments from a specific email */
  emailId?: string;
}

/**
 * Filter attachments by type
 */
function filterAttachments(
  attachments: TEmailAttachment[],
  filterType: AttachmentFilterType
): TEmailAttachment[] {
  switch (filterType) {
    case 'images':
      return attachments.filter((a) => isImageMimeType(a.mime_type));
    case 'documents':
      return attachments.filter((a) => isDocumentMimeType(a.mime_type));
    default:
      return attachments;
  }
}

/**
 * Download an attachment
 */
function handleDownloadAttachment(attachment: TEmailAttachment) {
  if (attachment.url) {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.filename;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function AttachmentsModal({ onClose, emailId }: AttachmentsModalProps) {
  const t = useTranslations('email');
  const [activeFilter, setActiveFilter] =
    useState<AttachmentFilterType>('all');

  // Fetch emails with attachments
  const { data: emailsData, isLoading } = useEmails({
    has_attachments: true,
    limit: 100, // Get a reasonable number of emails with attachments
  });

  // Extract all attachments from emails
  const allAttachments = useMemo(() => {
    if (!emailsData?.data) return [];

    // If emailId is provided, filter to just that email's attachments
    const emails = emailId
      ? emailsData.data.filter((email) => email.id === emailId)
      : emailsData.data;

    // Flatten all attachments from all emails with email metadata
    return emails.flatMap((email) =>
      (email.attachments || []).map((attachment) => ({
        ...attachment,
        emailSubject: email.subject,
        emailDate: email.received_at || email.sent_at || email.created_at,
      }))
    );
  }, [emailsData?.data, emailId]);

  // Apply filter
  const filteredAttachments = useMemo(
    () => filterAttachments(allAttachments, activeFilter),
    [allAttachments, activeFilter]
  );

  // Filter buttons configuration
  const filterButtons: {
    type: AttachmentFilterType;
    labelKey: string;
    icon: React.ReactNode;
  }[] = [
    {
      type: 'all',
      labelKey: 'attachments.filterAll',
      icon: <PiFunnelSimple className="h-4 w-4" />,
    },
    {
      type: 'images',
      labelKey: 'attachments.filterImages',
      icon: <PiImage className="h-4 w-4" />,
    },
    {
      type: 'documents',
      labelKey: 'attachments.filterDocuments',
      icon: <PiFileText className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex max-h-[85vh] flex-col">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <PiFolderOpen className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {t('attachments.title')}
            </h2>
            {!isLoading && (
              <p className="text-sm text-gray-500">
                {filteredAttachments.length}{' '}
                {filteredAttachments.length === 1
                  ? 'Anhang'
                  : 'Anhänge'}
              </p>
            )}
          </div>
        </div>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          title={t('common.close')}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>

      {/* Filter buttons */}
      <div className="mb-4 flex flex-wrap gap-2">
        {filterButtons.map((filter) => (
          <Button
            key={filter.type}
            variant={activeFilter === filter.type ? 'solid' : 'outline'}
            color={activeFilter === filter.type ? 'primary' : 'DEFAULT'}
            size="sm"
            onClick={() => setActiveFilter(filter.type)}
            className={cn(
              'flex items-center gap-2',
              activeFilter !== filter.type && 'text-gray-600'
            )}
          >
            {filter.icon}
            {t(filter.labelKey)}
          </Button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          // Loading state
          <div className="flex flex-col items-center justify-center py-12">
            <Spinner size="lg" />
            <Text className="mt-4 text-gray-500">{t('templates.loading')}</Text>
          </div>
        ) : filteredAttachments.length === 0 ? (
          // Empty state
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-12">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <PiFolderOpen className="h-6 w-6 text-gray-400" />
            </div>
            <Text className="text-sm font-medium text-gray-900">
              {t('attachments.noAttachments')}
            </Text>
          </div>
        ) : (
          // Attachments grid
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredAttachments.map((attachment) => (
              <AttachmentCard
                key={attachment.id}
                attachment={attachment}
                onDownload={handleDownloadAttachment}
                downloadTooltip={t('attachments.download')}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-end border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  );
}

export default AttachmentsModal;
