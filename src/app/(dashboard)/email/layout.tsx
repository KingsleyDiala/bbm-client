'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, usePathname, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  EmailLayout,
  EmailSidebar,
  EmailList,
  useEmailLayout,
} from '@/app/shared/email/layout';
import {
  useEmails,
  useToggleEmailStar,
  useMarkEmailAsRead,
  useMarkEmailAsUnread,
  useMoveEmailToFolder,
  useDeleteEmail,
} from '@/hooks/api/use-emails';
import { useEmailAccounts } from '@/hooks/api/use-email-accounts';
import { useEmailLabels } from '@/hooks/api/use-email-labels';
import { TEmailFolder } from '@/data/api/email';
import { routes } from '@/config/routes';
import { Spinner } from '@heroui/react';
import { PiPlus, PiEnvelopeSimple, PiGear } from 'react-icons/pi';
import { Button } from 'rizzui';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import PageHeader from '@/app/shared/page-header';
import { ComposeEmailModal } from '@/app/shared/email/compose/compose-email-modal';
import { AddLabelModal } from '@/app/shared/email/labels/add-label-modal';

// Map route paths to folder types
const folderMap: Record<string, TEmailFolder> = {
  '/email': 'INBOX',
  '/email/inbox': 'INBOX',
  '/email/sent': 'SENT',
  '/email/drafts': 'DRAFTS',
  '/email/deleted': 'TRASH',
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

function EmailListWrapper() {
  const t = useTranslations('email');
  const pathname = usePathname();

  // Determine current folder from pathname
  const currentFolder = useMemo(() => {
    if (
      pathname.includes('/email/marked') ||
      pathname.includes('/email/important')
    ) {
      return undefined; // These are filtered views, not folders
    }
    return folderMap[pathname] || 'INBOX';
  }, [pathname]);

  // Determine if we're on a starred/important filter
  const isStarredFilter =
    pathname.includes('/email/marked') || pathname.includes('/email/important');

  // Fetch emails based on current folder/filter
  const {
    data: emailsData,
    isLoading,
    error,
  } = useEmails({
    folder: currentFolder,
    is_starred: isStarredFilter ? true : undefined,
  });

  // Mutations
  const toggleStar = useToggleEmailStar();
  const markAsRead = useMarkEmailAsRead();
  const markAsUnread = useMarkEmailAsUnread();
  const moveToFolder = useMoveEmailToFolder();
  const deleteEmail = useDeleteEmail();

  // Get the list title
  const getTitle = () => {
    if (pathname.includes('/email/marked')) return t('sidebar.marked');
    if (pathname.includes('/email/important')) return t('sidebar.important');
    return currentFolder
      ? t(folderTranslationKeys[currentFolder])
      : t('sidebar.inbox');
  };

  // Transform API emails to EmailItem format
  const emails = useMemo(() => {
    if (!emailsData?.data) return [];
    return emailsData.data.map((email) => ({
      id: email.id,
      from: {
        name: email.from.name || email.from.email,
        email: email.from.email,
        avatar: undefined,
      },
      subject: email.subject,
      preview: email.snippet || email.body_text?.slice(0, 150) || '',
      date: new Date(email.received_at || email.created_at),
      isRead: email.status === 'READ',
      isStarred: email.is_starred,
      hasAttachment: email.has_attachments,
      labels: email.labels?.map((l) => l.name),
    }));
  }, [emailsData]);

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
      const email = emailsData?.data.find((e) => e.id === emailId);
      if (email) {
        if (email.status === 'READ') {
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
      if (currentFolder === 'TRASH') {
        // Permanently delete if already in trash
        deleteEmail.mutate({ id: emailId, permanent: true });
      } else {
        // Move to trash
        moveToFolder.mutate({ id: emailId, folder: 'TRASH' });
      }
    },
    [currentFolder, deleteEmail, moveToFolder]
  );

  const handleArchive = useCallback(
    (emailId: string) => {
      moveToFolder.mutate({ id: emailId, folder: 'ARCHIVE' });
    },
    [moveToFolder]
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
    />
  );
}

interface EmailSidebarWrapperProps {
  labels?: Array<{ id: string; name: string; color?: string }>;
}

function EmailSidebarWrapper({ labels }: EmailSidebarWrapperProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const { openModal, closeModal } = useStackedModal();

  // Determine active folder from pathname
  const activeFolder = useMemo(() => {
    if (pathname === routes.email.home || pathname === routes.email.inbox)
      return 'inbox';
    if (pathname === routes.email.sent) return 'sent';
    if (pathname === routes.email.drafts) return 'drafts';
    if (pathname === routes.email.deleted) return 'trash';
    if (pathname === routes.email.marked || pathname === routes.email.important)
      return 'starred';
    return 'inbox';
  }, [pathname]);

  // Determine active label from params
  const activeLabel = useMemo(() => {
    if (pathname.includes('/email/label/')) {
      return params.id as string;
    }
    return undefined;
  }, [pathname, params]);

  const handleFolderSelect = useCallback(
    (folderId: string) => {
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
          router.push(routes.email.marked);
          break;
        case 'trash':
          router.push(routes.email.deleted);
          break;
        default:
          router.push(routes.email.home);
      }
    },
    [router]
  );

  const handleLabelSelect = useCallback(
    (labelId: string) => {
      router.push(routes.email.label(labelId));
    },
    [router]
  );

  const handleAddLabel = useCallback(() => {
    openModal(<AddLabelModal onClose={closeModal} />, { size: 'sm' });
  }, [openModal, closeModal]);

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
      onFolderSelect={handleFolderSelect}
      onLabelSelect={handleLabelSelect}
      onAddLabel={handleAddLabel}
    />
  );
}

function EmailPreviewPlaceholder() {
  const t = useTranslations('email');
  const { selectedEmailId } = useEmailLayout();

  // For now, show a placeholder - full preview will be implemented later
  if (!selectedEmailId) {
    return (
      <div className="flex h-full items-center justify-center text-gray-500">
        {t('preview.selectEmailToView')}
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center">
      <Spinner color="primary" size="lg" variant="dots" />
    </div>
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
  const { openModal, closeModal } = useStackedModal();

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
  const isDetailPage =
    pathname.match(/^\/email\/[^/]+$/) &&
    ![
      'marked',
      'drafts',
      'sent',
      'important',
      'deleted',
      'compose',
      'settings',
      'attachments',
      'templates',
    ].includes(pathname.split('/').pop() || '');

  const handleComposeEmail = useCallback(() => {
    openModal(<ComposeEmailModal onClose={closeModal} />, { size: '5xl' });
  }, [openModal, closeModal]);

  // For settings/compose/detail pages, render children directly
  if (isSettingsPage || isComposePage || isDetailPage) {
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
        sidebar={<EmailSidebarWrapper labels={sidebarLabels} />}
        list={<EmailListWrapper />}
        preview={<EmailPreviewPlaceholder />}
      >
        {children}
      </EmailLayout>
    </div>
  );
}
