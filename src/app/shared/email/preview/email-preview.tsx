'use client';

import { useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import SimpleBar from '@/components/ui/simplebar';
import cn from '@/utils/class-names';
import { useEmailLayout } from '../layout/email-layout';
import { EmailHeader } from './email-header';
import { EmailBody, type EmailSender } from './email-body';
import { EmailAttachments, type Attachment } from './email-attachments';
import { InlineReply } from './inline-reply';

export interface EmailLabel {
  id: string;
  name?: string;
  color?: string;
}

export interface Email {
  id: string;
  email_account_id?: string;
  from: EmailSender;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  date: Date;
  htmlContent: string;
  attachments?: Attachment[];
  labels?: EmailLabel[];
  isRead?: boolean;
  isStarred?: boolean;
  isFlagged?: boolean;
}

export interface EmailPreviewProps {
  /** The email to display */
  email?: Email | null;
  /** All emails in the list (for navigation) */
  emails?: Email[];
  /** Callback when navigating to a different email */
  onNavigate?: (emailId: string) => void;
  /** Callback when back button is clicked (mobile) */
  onBack?: () => void;
  /** Callback when flag is toggled */
  onToggleFlag?: (emailId: string) => void;
  /** Callback when print is clicked */
  onPrint?: (email: Email) => void;
  /** Callback when delete is clicked */
  onDelete?: (emailId: string) => void;
  /** Callback when archive is clicked */
  onArchive?: (emailId: string) => void;
  /** Callback when read/unread is toggled (used by More Options menu) */
  onToggleRead?: (emailId: string) => void;
  /** Callback when manage labels is clicked */
  onManageLabels?: (emailId: string, currentLabelIds: string[]) => void;
  /** Callback when reply is sent */
  onSendReply?: (data: {
    to: string;
    cc: string[];
    bcc: string[];
    content: string;
    attachments: File[];
    originalEmailId: string;
  }) => void;
  /** Callback when reply is scheduled */
  onScheduleReply?: (data: {
    to: string;
    cc: string[];
    bcc: string[];
    content: string;
    scheduledAt: Date;
    attachments: File[];
    originalEmailId: string;
  }) => void;
  /** Callback when attachment download is clicked */
  onDownloadAttachment?: (attachment: Attachment) => void;
  /** Function to get download URL for attachment preview */
  getAttachmentDownloadUrl?: (attachmentId: string) => Promise<string>;
  /** Whether a reply is being sent */
  isSendingReply?: boolean;
  /** Whether the last reply was sent successfully (triggers content clearing) */
  replySendSuccess?: boolean;
  /** Custom class name */
  className?: string;
}

// Animation variants for content transitions
const contentVariants = {
  initial: {
    opacity: 0,
    x: 20,
  },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: 0.15,
    },
  },
};

const emptyStateVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.15 },
  },
};

export function EmailPreview({
  email,
  emails = [],
  onNavigate,
  onBack,
  onToggleFlag,
  onPrint,
  onDelete,
  onArchive,
  onToggleRead,
  onManageLabels,
  onSendReply,
  onScheduleReply,
  onDownloadAttachment,
  getAttachmentDownloadUrl,
  isSendingReply = false,
  replySendSuccess = false,
  className,
}: EmailPreviewProps) {
  const t = useTranslations('email');
  const { isMobile } = useEmailLayout();

  // Calculate current email index for navigation
  const { currentIndex, totalEmails } = useMemo(() => {
    if (!email || emails.length === 0) {
      return { currentIndex: 0, totalEmails: 0 };
    }
    const index = emails.findIndex((e) => e.id === email.id);
    return {
      currentIndex: index >= 0 ? index + 1 : 0,
      totalEmails: emails.length,
    };
  }, [email, emails]);

  // Navigation handlers
  const handlePrevious = useCallback(() => {
    if (currentIndex > 1 && emails[currentIndex - 2]) {
      onNavigate?.(emails[currentIndex - 2].id);
    }
  }, [currentIndex, emails, onNavigate]);

  const handleNext = useCallback(() => {
    if (currentIndex < totalEmails && emails[currentIndex]) {
      onNavigate?.(emails[currentIndex].id);
    }
  }, [currentIndex, totalEmails, emails, onNavigate]);

  // Reply handlers
  const handleSendReply = useCallback(
    (data: {
      to: string;
      cc: string[];
      bcc: string[];
      content: string;
      attachments: File[];
    }) => {
      if (!email) return;
      onSendReply?.({
        ...data,
        originalEmailId: email.id,
      });
    },
    [email, onSendReply]
  );

  const handleScheduleReply = useCallback(
    (data: {
      to: string;
      cc: string[];
      bcc: string[];
      content: string;
      scheduledAt: Date;
      attachments: File[];
    }) => {
      if (!email) return;
      onScheduleReply?.({
        ...data,
        originalEmailId: email.id,
      });
    },
    [email, onScheduleReply]
  );

  // Empty state when no email is selected
  if (!email) {
    return (
      <div className={cn('flex h-full flex-col', className)}>
        <AnimatePresence mode="wait">
          <motion.div
            key="empty"
            variants={emptyStateVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex h-full flex-col items-center justify-center p-8 text-center"
          >
            <div className="mb-4 rounded-full bg-gray-100 p-4">
              <svg
                className="h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t('preview.noEmailSelected')}
            </h3>
            <p className="max-w-sm text-sm text-gray-500">
              {t('preview.selectEmailToView')}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Header with navigation and actions */}
      <EmailHeader
        currentIndex={currentIndex}
        totalEmails={totalEmails}
        isFlagged={email.isFlagged}
        isRead={email.isRead}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onBack={onBack}
        onToggleFlag={() => onToggleFlag?.(email.id)}
        onPrint={() => onPrint?.(email)}
        onDelete={() => onDelete?.(email.id)}
        onArchive={() => onArchive?.(email.id)}
        onToggleRead={() => onToggleRead?.(email.id)}
        onManageLabels={() => {
          if (email.labels) {
            onManageLabels?.(email.id, email.labels.map(l => l.id));
          } else {
            onManageLabels?.(email.id, []);
          }
        }}
        showBackButton={isMobile}
      />

      {/* Scrollable email content including reply */}
      <SimpleBar className="min-h-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={email.id}
            variants={contentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {/* Email body with sender info and content */}
            <EmailBody
              sender={email.from}
              subject={email.subject}
              date={email.date}
              htmlContent={email.htmlContent}
              to={email.to}
              cc={email.cc}
            />

            {/* Attachments section */}
            {email.attachments && email.attachments.length > 0 && (
              <EmailAttachments
                attachments={email.attachments}
                onDownload={onDownloadAttachment}
                getDownloadUrl={getAttachmentDownloadUrl}
              />
            )}

            {/* Inline reply composer */}
            <InlineReply
              to={email.from.email}
              cc={email.cc}
              onSend={handleSendReply}
              onSchedule={handleScheduleReply}
              isSending={isSendingReply}
              sendSuccess={replySendSuccess}
            />
          </motion.div>
        </AnimatePresence>
      </SimpleBar>
    </div>
  );
}

export default EmailPreview;
