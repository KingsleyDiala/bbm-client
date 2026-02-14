'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  EmailLayout,
  EmailSidebar,
  EmailList,
  useEmailLayout,
} from '@/app/shared/email/layout';
import type { EmailItem } from '@/app/shared/email/layout';
import {
  useEmails,
  useEmail,
  useEmailStats,
  useToggleEmailStar,
  useMarkEmailAsRead,
  useMarkEmailAsUnread,
  useMoveEmailToFolder,
  useDeleteEmail,
  useSendReply,
  useScheduleEmail,
} from '@/hooks/api/use-emails';
import { useAssignEmailLabels } from '@/hooks/api/use-email-mutations';
import { useEmailAccounts } from '@/hooks/api/use-email-accounts';
import { useAutoEmailSync } from '@/hooks/api/use-auto-email-sync';
import { useEmailLabels, useEmailLabel } from '@/hooks/api/use-email-labels';
import { TEmailFolder, emailApi } from '@/data/api/email';
import { routes } from '@/config/routes';
import { Spinner } from '@heroui/react';
import { PiPlus, PiEnvelopeSimple, PiGear } from 'react-icons/pi';
import { Button } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import PageHeader from '@/app/shared/page-header';
import { ComposeEmailModal } from '@/app/shared/email/compose/compose-email-modal';
import { AddLabelModal } from '@/app/shared/email/labels/add-label-modal';
import { AssignLabelsModal } from '@/app/shared/email/labels/assign-labels-modal';
import { useConfirmationModal } from '@/hooks/use-confirmation-modal';
import { EmailPreview } from '@/app/shared/email/preview';
import type { Email as PreviewEmail } from '@/app/shared/email/preview';
import type { Attachment } from '@/app/shared/email/preview';

// Map route paths to folder types
const folderMap: Record<string, TEmailFolder> = {
  '/email': 'INBOX',
  '/email/inbox': 'INBOX',
  '/email/sent': 'SENT',
  '/email/drafts': 'DRAFTS',
  '/email/deleted': 'TRASH',
  '/email/trash': 'TRASH',
  '/email/spam': 'SPAM',
  '/email/archive': 'ARCHIVE',
};

// Map folder types to translation keys
const folderTranslationKeys: Record<TEmailFolder, string> = {
  INBOX: 'sidebar.inbox',
  SENT: 'sidebar.sent',
  DRAFTS: 'sidebar.drafts',
  TRASH: 'sidebar.trash',
  SPAM: 'sidebar.spam',
  ARCHIVE: 'sidebar.archive',
};

interface EmailListWrapperProps {
  emailAccountId?: string;
  activeLabel?: string;
}

function EmailListWrapper({
  emailAccountId,
  activeLabel,
}: EmailListWrapperProps) {
  const t = useTranslations('email');
  const pathname = usePathname();
  const { setEmailIds } = useEmailLayout();

  // Fetch label data if viewing a label
  const { data: labelData } = useEmailLabel(activeLabel);

  // Determine current folder from pathname
  const currentFolder = useMemo(() => {
    if (
      pathname.includes('/email/marked') ||
      pathname.includes('/email/starred') ||
      pathname.includes('/email/important') ||
      pathname.includes('/email/label/')
    ) {
      return undefined; // These are filtered views, not folders
    }
    return folderMap[pathname] || 'INBOX';
  }, [pathname]);

  // Determine if we're on a starred/important filter
  const isStarredFilter =
    pathname.includes('/email/marked') ||
    pathname.includes('/email/starred') ||
    pathname.includes('/email/important');

  // Fetch emails based on current folder/filter/label
  const {
    data: emailsData,
    isLoading,
    error,
  } = useEmails({
    email_account_id: emailAccountId,
    folder: currentFolder,
    is_starred: isStarredFilter ? true : undefined,
    label_ids: activeLabel ? [activeLabel] : undefined,
  });

  // Auto-sync on focus, visibility change, and periodic interval
  const { triggerSync, isSyncing } = useAutoEmailSync({
    emailAccountId,
    enabled: !!emailAccountId,
    intervalMs: 5 * 60 * 1000, // 5 minutes
    syncOnFocus: true,
    syncOnVisibilityChange: true,
    minSyncIntervalMs: 30 * 1000, // 30 seconds minimum between syncs
  });

  const handleRefresh = useCallback(() => {
    triggerSync();
  }, [triggerSync]);

  // Mutations
  const toggleStar = useToggleEmailStar();
  const markAsRead = useMarkEmailAsRead();
  const markAsUnread = useMarkEmailAsUnread();
  const moveToFolder = useMoveEmailToFolder();
  const deleteEmail = useDeleteEmail();
  const showConfirm = useConfirmationModal();

  // Get the list title
  const getTitle = () => {
    if (activeLabel && labelData) return labelData.name;
    if (pathname.includes('/email/marked')) return t('sidebar.marked');
    if (pathname.includes('/email/starred')) return t('sidebar.marked');
    if (pathname.includes('/email/important')) return t('sidebar.important');
    if (pathname.includes('/email/spam')) return t('sidebar.spam');
    if (pathname.includes('/email/trash')) return t('sidebar.trash');
    return currentFolder
      ? t(folderTranslationKeys[currentFolder])
      : t('sidebar.inbox');
  };

  // Transform API emails to EmailItem format
  // The API returns flat from_address/from_name fields from Prisma,
  // not a nested from: { email, name } object
  const emails = useMemo(() => {
    if (!emailsData?.data) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return emailsData.data.map((email: any) => {
      // Handle both flat (from_address/from_name) and nested (from.email/from.name) shapes
      const fromEmail =
        (email.from as { email?: string })?.email ||
        (email as { from_address?: string }).from_address ||
        '';
      const fromName =
        (email.from as { name?: string })?.name ||
        (email as { from_name?: string }).from_name ||
        fromEmail;

      return {
        id: email.id as string,
        from: {
          name: fromName,
          email: fromEmail,
          avatar: undefined,
        },
        subject: (email.subject as string) || '',
        preview:
          (email as { snippet?: string }).snippet ||
          (email as { body_text?: string }).body_text?.slice(0, 150) ||
          '',
        date: new Date(
          (email.received_at as string) || (email.created_at as string)
        ),
        isRead: email.is_read === true,
        isStarred: email.is_starred as boolean,
        hasAttachment: email.has_attachments as boolean,
        labels: (email.labels as Array<{ name: string }>)?.map((l) => l.name),
      };
    });
  }, [emailsData]);

  // Sync email IDs to context for preview navigation (prev/next)
  useEffect(() => {
    setEmailIds(emails.map((e) => e.id));
  }, [emails, setEmailIds]);

  const handleToggleStar = useCallback(
    (emailId: string) => {
      const email = emailsData?.data.find((e) => e.id === emailId);
      if (email) {
        toggleStar.mutate({ id: emailId, is_starred: !email.is_starred });
      }
    },
    [emailsData, toggleStar]
  );

  const handleToggleRead = useCallback(
    (emailId: string) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const email = emailsData?.data.find((e) => e.id === emailId) as any;
      if (email) {
        if (email.is_read) {
          markAsUnread.mutate(emailId);
        } else {
          markAsRead.mutate(emailId);
        }
      }
    },
    [emailsData, markAsRead, markAsUnread]
  );

  const handleDelete = useCallback(
    (emailId: string) => {
      const isPermanent = currentFolder === 'TRASH';
      showConfirm({
        title: t('confirmations.deleteTitle'),
        description: isPermanent
          ? t('confirmations.permanentDeleteDescription')
          : t('confirmations.deleteDescription'),
        confirmColor: 'danger',
        confirmLabel: t('list.actions.delete'),
        onConfirm: () => {
          if (isPermanent) {
            deleteEmail.mutate({ id: emailId, permanent: true });
          } else {
            moveToFolder.mutate({ id: emailId, folder: 'TRASH' });
          }
        },
      });
    },
    [currentFolder, deleteEmail, moveToFolder, showConfirm, t]
  );

  const handleArchive = useCallback(
    (emailId: string) => {
      showConfirm({
        title: t('confirmations.archiveTitle'),
        description: t('confirmations.archiveDescription'),
        onConfirm: () => {
          moveToFolder.mutate({ id: emailId, folder: 'ARCHIVE' });
        },
      });
    },
    [moveToFolder, showConfirm, t]
  );

  // Auto-mark email as read when opened
  const handleEmailOpen = useCallback(
    (email: EmailItem) => {
      if (!email.isRead) {
        markAsRead.mutate(email.id);
      }
    },
    [markAsRead]
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-red-500">
        {t('errors.loadFailed')}
      </div>
    );
  }

  return (
    <EmailList
      emails={emails}
      title={getTitle()}
      onToggleStar={handleToggleStar}
      onToggleRead={handleToggleRead}
      onDelete={handleDelete}
      onArchive={handleArchive}
      onEmailOpen={handleEmailOpen}
      onRefresh={emailAccountId ? handleRefresh : undefined}
      isRefreshing={isSyncing}
    />
  );
}

interface EmailSidebarWrapperProps {
  labels?: Array<{ id: string; name: string; color?: string }>;
  /** The default email account ID for creating labels */
  defaultEmailAccountId?: string;
  /** The currently active label ID */
  activeLabel?: string;
}

function EmailSidebarWrapper({
  labels,
  defaultEmailAccountId,
  activeLabel,
}: EmailSidebarWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { openModal, closeModal } = useStackedModal();
  const { setSelectedEmailId } = useEmailLayout();

  // Fetch email stats for folder badges
  const { data: stats } = useEmailStats(defaultEmailAccountId);

  // Map stats to folder IDs for badge counts
  const folderCounts = useMemo(() => {
    if (!stats) return undefined;
    return {
      inbox: stats.unread,
      starred: stats.starred,
      drafts: stats.drafts,
      spam: stats.spam,
      trash: stats.trash,
    };
  }, [stats]);

  // Determine active folder from pathname
  const activeFolder = useMemo(() => {
    if (pathname === routes.email.home || pathname === routes.email.inbox)
      return 'inbox';
    if (pathname === routes.email.sent) return 'sent';
    if (pathname === routes.email.drafts) return 'drafts';
    if (pathname === routes.email.deleted || pathname === routes.email.trash)
      return 'trash';
    if (pathname === routes.email.spam) return 'spam';
    if (pathname === routes.email.archive) return 'archive';
    if (
      pathname === routes.email.marked ||
      pathname === routes.email.starred ||
      pathname === routes.email.important
    )
      return 'starred';
    if (pathname === routes.email.scheduled) return 'scheduled';
    return 'inbox';
  }, [pathname]);

  const handleFolderSelect = useCallback(
    (folderId: string) => {
      // Clear selected email when switching folders
      setSelectedEmailId(null);

      switch (folderId) {
        case 'inbox':
          router.push(routes.email.home);
          break;
        case 'sent':
          router.push(routes.email.sent);
          break;
        case 'drafts':
          router.push(routes.email.drafts);
          break;
        case 'starred':
          router.push(routes.email.starred);
          break;
        case 'spam':
          router.push(routes.email.spam);
          break;
        case 'archive':
          router.push(routes.email.archive);
          break;
        case 'trash':
          router.push(routes.email.trash);
          break;
        case 'scheduled':
          router.push(routes.email.scheduled);
          break;
        default:
          router.push(routes.email.home);
      }
    },
    [router, setSelectedEmailId]
  );

  const handleLabelSelect = useCallback(
    (labelId: string) => {
      // Clear selected email when switching labels
      setSelectedEmailId(null);
      router.push(routes.email.label(labelId));
    },
    [router, setSelectedEmailId]
  );

  const handleAddLabel = useCallback(() => {
    if (!defaultEmailAccountId) {
      console.warn('No email account available for creating labels');
      return;
    }
    openModal(
      <AddLabelModal
        emailAccountId={defaultEmailAccountId}
        onClose={closeModal}
      />,
      { size: 'sm' }
    );
  }, [openModal, closeModal, defaultEmailAccountId]);

  // Transform labels for sidebar
  const sidebarLabels = labels?.map((label) => ({
    id: label.id,
    name: label.name,
    color: label.color ?? 'bg-gray-500',
  }));

  return (
    <EmailSidebar
      activeFolder={activeFolder}
      activeLabel={activeLabel}
      labels={sidebarLabels}
      folderCounts={folderCounts}
      onFolderSelect={handleFolderSelect}
      onLabelSelect={handleLabelSelect}
      onAddLabel={handleAddLabel}
      emailAccountId={defaultEmailAccountId}
    />
  );
}

function EmailPreviewWrapper() {
  const t = useTranslations('email');
  const { selectedEmailId, setShowPreview, setSelectedEmailId, emailIds } =
    useEmailLayout();
  const printFrameRef = useRef<HTMLIFrameElement | null>(null);
  const { openModal, closeModal } = useStackedModal();

  // Track reply send success for clearing the inline reply content
  const [replySendSuccess, setReplySendSuccess] = useState(false);

  // Fetch full email details when selected
  const { data: emailData, isLoading } = useEmail(selectedEmailId ?? undefined);

  // Mutations for preview actions
  const toggleStar = useToggleEmailStar();
  const markAsRead = useMarkEmailAsRead();
  const markAsUnread = useMarkEmailAsUnread();
  const moveToFolder = useMoveEmailToFolder();
  const deleteEmail = useDeleteEmail();
  const sendReply = useSendReply();
  const scheduleEmail = useScheduleEmail();
  const { assignLabels } = useAssignEmailLabels();
  const showConfirm = useConfirmationModal();

  // Reset success state after it's been consumed by InlineReply
  useEffect(() => {
    if (replySendSuccess) {
      // Reset after a tick to allow InlineReply to react
      const timer = setTimeout(() => setReplySendSuccess(false), 100);
      return () => clearTimeout(timer);
    }
  }, [replySendSuccess]);

  // Set success state when mutations succeed
  useEffect(() => {
    if (sendReply.isSuccess) {
      setReplySendSuccess(true);
      sendReply.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sendReply.isSuccess]);

  useEffect(() => {
    if (scheduleEmail.isSuccess) {
      setReplySendSuccess(true);
      scheduleEmail.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scheduleEmail.isSuccess]);

  // Transform API email to preview Email shape
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const previewEmail = useMemo((): PreviewEmail | null => {
    if (!emailData) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = emailData as any;

    const fromEmail = raw.from?.email || raw.from_address || '';
    const fromName = raw.from?.name || raw.from_name || fromEmail;

    const toAddresses: string[] =
      raw.to?.map((r: { email: string; name?: string }) =>
        r.name ? `${r.name} <${r.email}>` : r.email
      ) ||
      raw.to_addresses ||
      [];

    const ccAddresses: string[] =
      raw.cc?.map((r: { email: string; name?: string }) =>
        r.name ? `${r.name} <${r.email}>` : r.email
      ) ||
      raw.cc_addresses ||
      [];

    const attachments: Attachment[] = (raw.attachments || []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (att: any) => ({
        id: att.id,
        filename: att.filename,
        size: att.size || 0,
        mimeType:
          att.mime_type || att.content_type || 'application/octet-stream',
        url: att.url,
      })
    );

    return {
      id: raw.id,
      email_account_id: raw.email_account_id,
      from: {
        name: fromName,
        email: fromEmail,
        avatar: undefined,
      },
      to: toAddresses,
      cc: ccAddresses,
      subject: raw.subject || '',
      date: new Date(raw.received_at || raw.created_at),
      htmlContent: raw.body_html || raw.body_text || '',
      attachments,
      labels: raw.labels || [],
      isRead: raw.is_read === true,
      isStarred: raw.is_starred === true,
      isFlagged: raw.is_starred === true,
    };
  }, [emailData]);

  const handleBack = useCallback(() => {
    setShowPreview(false);
    setSelectedEmailId(null);
  }, [setShowPreview, setSelectedEmailId]);

  // Navigation: select adjacent email from the shared emailIds list
  const handleNavigate = useCallback(
    (emailId: string) => {
      setSelectedEmailId(emailId);
    },
    [setSelectedEmailId]
  );

  const handleToggleFlag = useCallback(
    (emailId: string) => {
      if (!emailData) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = emailData as any;
      toggleStar.mutate({ id: emailId, is_starred: !raw.is_starred });
    },
    [emailData, toggleStar]
  );

  // Print handler: open browser print dialog for email content
  const handlePrint = useCallback(
    (email: PreviewEmail) => {
      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${email.subject}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 40px; color: #111; }
            .header { border-bottom: 1px solid #ddd; padding-bottom: 16px; margin-bottom: 24px; }
            .from { font-size: 16px; font-weight: 600; }
            .email { color: #666; font-size: 14px; }
            .meta { display: flex; justify-content: space-between; margin-top: 8px; font-size: 13px; color: #666; }
            .subject { font-size: 20px; font-weight: 600; margin-top: 16px; }
            .content { margin-top: 24px; line-height: 1.6; }
            @media print { body { margin: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="from">${email.from.name}</div>
            <div class="email">${email.from.email}</div>
            <div class="meta">
              <span>${t('compose.to')}: ${email.to.join(', ')}</span>
              <span>${email.date.toLocaleDateString('de-DE', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}</span>
            </div>
            <div class="subject">${email.subject}</div>
          </div>
          <div class="content">${email.htmlContent}</div>
        </body>
        </html>
      `;

      // Use a hidden iframe for printing
      let iframe = printFrameRef.current;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        document.body.appendChild(iframe);
        printFrameRef.current = iframe;
      }

      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(printContent);
        doc.close();
        // Wait for content to render, then print
        setTimeout(() => {
          iframe?.contentWindow?.print();
        }, 250);
      }
    },
    [t]
  );

  // Mark as read/unread handler (used by "More Options" menu)
  const handleToggleRead = useCallback(
    (emailId: string) => {
      if (!emailData) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = emailData as any;
      if (raw.is_read) {
        markAsUnread.mutate(emailId);
      } else {
        markAsRead.mutate(emailId);
      }
    },
    [emailData, markAsRead, markAsUnread]
  );

  const handleDelete = useCallback(
    (emailId: string) => {
      showConfirm({
        title: t('confirmations.deleteTitle'),
        description: t('confirmations.deleteDescription'),
        confirmColor: 'danger',
        confirmLabel: t('list.actions.delete'),
        onConfirm: () => {
          deleteEmail.mutate({ id: emailId });
          setShowPreview(false);
          setSelectedEmailId(null);
        },
      });
    },
    [deleteEmail, setShowPreview, setSelectedEmailId, showConfirm, t]
  );

  const handleArchive = useCallback(
    (emailId: string) => {
      showConfirm({
        title: t('confirmations.archiveTitle'),
        description: t('confirmations.archiveDescription'),
        onConfirm: () => {
          moveToFolder.mutate({ id: emailId, folder: 'ARCHIVE' });
          setShowPreview(false);
          setSelectedEmailId(null);
        },
      });
    },
    [moveToFolder, setShowPreview, setSelectedEmailId, showConfirm, t]
  );

  // Reply handler: send reply to the original email
  const handleSendReply = useCallback(
    (data: {
      to: string;
      cc: string[];
      bcc: string[];
      content: string;
      attachments: File[];
      originalEmailId: string;
    }) => {
      sendReply.mutate({
        emailId: data.originalEmailId,
        body_html: data.content,
        cc: data.cc.length > 0 ? data.cc : undefined,
        bcc: data.bcc.length > 0 ? data.bcc : undefined,
        attachments: data.attachments.length > 0 ? data.attachments : undefined,
      });
    },
    [sendReply]
  );

  // Schedule reply handler: schedule the reply for later
  const handleScheduleReply = useCallback(
    (data: {
      to: string;
      cc: string[];
      bcc: string[];
      content: string;
      scheduledAt: Date;
      attachments: File[];
      originalEmailId: string;
    }) => {
      // For scheduled replies, we need to get the subject from the original email
      // and send as a new scheduled email
      if (!previewEmail || !previewEmail.email_account_id) return;

      scheduleEmail.mutate({
        email_account_id: previewEmail.email_account_id,
        to: [data.to],
        cc: data.cc.length > 0 ? data.cc : undefined,
        bcc: data.bcc.length > 0 ? data.bcc : undefined,
        subject: `Re: ${previewEmail.subject}`,
        body_html: data.content,
        scheduled_for: data.scheduledAt.toISOString(),
        attachments: data.attachments.length > 0 ? data.attachments : undefined,
      });
    },
    [scheduleEmail, previewEmail]
  );

  // Download attachment handler
  const handleDownloadAttachment = useCallback(
    async (attachment: Attachment) => {
      try {
        const response = await emailApi.downloadAttachment(attachment.id);
        // Create a blob URL and trigger download
        const blob = response.data;
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = attachment.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Failed to download attachment:', error);
      }
    },
    []
  );

  // Get download URL for attachment preview
  // Handles both S3-stored (pre-signed URL) and IMAP-sourced (stream endpoint) attachments
  const getAttachmentDownloadUrl = useCallback(
    async (attachmentId: string): Promise<string> => {
      // Import accountApi to get the download info
      const { accountApi } = await import('@/utils/api-core');
      const response = await accountApi.get(
        `/email/attachments/${attachmentId}/download`
      );
      const downloadInfo = response.data?.data;

      if (!downloadInfo?.url) {
        throw new Error('Could not get download URL');
      }

      // For S3-stored attachments, return the pre-signed URL directly
      if (!downloadInfo.requires_imap_fetch) {
        return downloadInfo.url;
      }

      // For IMAP-sourced attachments, fetch from the stream endpoint and create a blob URL
      // This handles authentication automatically through accountApi
      const streamResponse = await accountApi.get(
        `/email/attachments/${attachmentId}/stream`,
        { responseType: 'blob' }
      );

      const blob = new Blob([streamResponse.data], {
        type: downloadInfo.content_type || 'application/octet-stream',
      });

      return URL.createObjectURL(blob);
    },
    []
  );

  // Manage labels handler: open modal to assign/remove labels
  const handleManageLabels = useCallback(
    (emailId: string, currentLabelIds: string[]) => {
      if (!previewEmail?.email_account_id) {
        console.error('No email_account_id found in previewEmail');
        return;
      }

      openModal(
        <AssignLabelsModal
          emailAccountId={previewEmail.email_account_id}
          currentLabelIds={currentLabelIds}
          onSave={async (labelIds) => {
            try {
              await assignLabels({
                id: emailId,
                label_ids: labelIds,
              });
              closeModal();
            } catch (error) {
              console.error('Error saving labels:', error);
            }
          }}
          onClose={closeModal}
        />,
        { size: 'lg' }
      );
    },
    [openModal, closeModal, assignLabels, previewEmail]
  );

  // Build a minimal emails array with just IDs for navigation
  const navigationEmails = useMemo(
    () => emailIds.map((id) => ({ id }) as PreviewEmail),
    [emailIds]
  );

  if (!selectedEmailId) {
    return <EmailPreview email={null} />;
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  return (
    <EmailPreview
      email={previewEmail}
      emails={navigationEmails}
      onNavigate={handleNavigate}
      onBack={handleBack}
      onToggleFlag={handleToggleFlag}
      onPrint={handlePrint}
      onDelete={handleDelete}
      onArchive={handleArchive}
      onToggleRead={handleToggleRead}
      onManageLabels={handleManageLabels}
      onSendReply={handleSendReply}
      onScheduleReply={handleScheduleReply}
      onDownloadAttachment={handleDownloadAttachment}
      getAttachmentDownloadUrl={getAttachmentDownloadUrl}
      isSendingReply={sendReply.isPending || scheduleEmail.isPending}
      replySendSuccess={replySendSuccess}
    />
  );
}

// Empty state component when email is not configured
function EmailNotConfiguredState() {
  const t = useTranslations('email');
  const router = useRouter();

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center">
      <div className="rounded-full bg-gray-100 p-6">
        <PiEnvelopeSimple className="h-12 w-12 text-gray-400" />
      </div>
      <h3 className="mt-6 text-lg font-semibold text-gray-900">
        {t('emptyState.notConfigured.title')}
      </h3>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        {t('emptyState.notConfigured.description')}
      </p>
      <Button
        color="primary"
        className="mt-6"
        onClick={() => router.push(routes.email.settings)}
      >
        <PiGear className="me-2 h-4 w-4" />
        {t('emptyState.notConfigured.configureButton')}
      </Button>
    </div>
  );
}

export default function EmailLayoutPage({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useTranslations('email');
  const pathname = usePathname();
  const params = useParams();
  const { openModal, closeModal } = useStackedModal();

  // Determine active label from params
  const activeLabel = useMemo(() => {
    if (pathname.includes('/email/label/')) {
      return params.id as string;
    }
    return undefined;
  }, [pathname, params]);

  // Fetch email accounts to check if configured
  const { data: accounts, isLoading: isLoadingAccounts } = useEmailAccounts();

  // Fetch labels for sidebar
  const { data: labels } = useEmailLabels();

  // Check if email is configured
  const isEmailConfigured = accounts && accounts.length > 0;

  // Build page header with translations
  const pageHeader = useMemo(
    () => ({
      title: t('title'),
      breadcrumb: [
        { name: t('breadcrumb.home'), href: '/' },
        { name: t('breadcrumb.apps') },
        { name: t('title') },
      ],
    }),
    [t]
  );

  // Check if we're on a settings page or compose page
  const isSettingsPage = pathname.includes('/email/settings');
  const isComposePage = pathname === routes.email.compose;
  const isScheduledPage = pathname === routes.email.scheduled;
  const isTemplatesPage = pathname.includes('/email/templates');
  const isDetailPage =
    pathname.match(/^\/email\/[^/]+$/) &&
    ![
      'marked',
      'starred',
      'drafts',
      'sent',
      'important',
      'spam',
      'archive',
      'trash',
      'deleted',
      'scheduled',
      'compose',
      'settings',
      'attachments',
      'templates',
    ].includes(pathname.split('/').pop() || '');

  const handleComposeEmail = useCallback(() => {
    const defaultAccountId = accounts?.[0]?.id;
    if (!defaultAccountId) {
      console.error('No email account available');
      return;
    }
    openModal(
      <ComposeEmailModal
        onClose={closeModal}
        emailAccountId={defaultAccountId}
      />,
      { size: '5xl' }
    );
  }, [openModal, closeModal, accounts]);

  // For settings/compose/detail/scheduled/templates pages, render children directly
  if (isSettingsPage || isComposePage || isDetailPage || isScheduledPage || isTemplatesPage) {
    return <>{children}</>;
  }

  // Show loading state while checking accounts
  if (isLoadingAccounts) {
    return (
      <div className="@container">
        <PageHeader
          title={pageHeader.title}
          breadcrumb={pageHeader.breadcrumb}
        />
        <div className="flex h-[400px] items-center justify-center">
          <Spinner color="primary" size="lg" variant="dots" />
        </div>
      </div>
    );
  }

  // Show not configured state if no email accounts
  if (!isEmailConfigured) {
    return (
      <div className="@container">
        <PageHeader
          title={pageHeader.title}
          breadcrumb={pageHeader.breadcrumb}
        />
        <EmailNotConfiguredState />
      </div>
    );
  }

  // Transform labels for sidebar
  const sidebarLabels = labels?.map((label) => ({
    id: label.id,
    name: label.name,
    color: label.color,
  }));

  return (
    <div className="@container">
      {/* Page Header with New Email button on the right */}
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button color="primary" onClick={handleComposeEmail}>
          <PiPlus className="me-2 h-4 w-4" />
          {t('compose.newEmail')}
        </Button>
      </PageHeader>

      {/* Email Layout */}
      <EmailLayout
        sidebar={
          <EmailSidebarWrapper
            labels={sidebarLabels}
            defaultEmailAccountId={accounts?.[0]?.id}
            activeLabel={activeLabel}
          />
        }
        list={
          <EmailListWrapper
            emailAccountId={accounts?.[0]?.id}
            activeLabel={activeLabel}
          />
        }
        preview={<EmailPreviewWrapper />}
      >
        {children}
      </EmailLayout>
    </div>
  );
}
