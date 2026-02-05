'use client';

import { useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Spinner } from '@heroui/react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { ActionIcon } from '@/components/ui/action-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from 'rizzui';
import { routes } from '@/config/routes';
import { sanitizeHtml } from '@/utils/sanitize-html';
import { useLocale } from 'next-intl';
import {
  useEmail,
  useToggleEmailStar,
  useMarkEmailAsRead,
  useMoveEmailToFolder,
  useDeleteEmail,
} from '@/hooks/api/use-emails';
import {
  PiArrowLeft,
  PiStar,
  PiStarFill,
  PiTrash,
  PiArchive,
  PiArrowBendUpLeft,
  PiArrowBendUpRight,
  PiDotsThreeVertical,
  PiPaperclip,
  PiDownloadSimple,
} from 'react-icons/pi';

/**
 * Email Detail Page (Mobile View)
 *
 * Displays the full content of a single email.
 * This is primarily used for mobile devices where
 * the three-panel layout is not available.
 */
export default function EmailDetailPage() {
  const params = useParams();
  const router = useRouter();
  const t = useTranslations('email');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const emailId = params.id as string;

  // Fetch the email
  const { data: email, isLoading, error } = useEmail(emailId);

  // Mutations
  const toggleStar = useToggleEmailStar();
  const markAsRead = useMarkEmailAsRead();
  const moveToFolder = useMoveEmailToFolder();
  const deleteEmail = useDeleteEmail();

  // Mark as read when viewing
  useEffect(() => {
    if (email && email.status === 'UNREAD') {
      markAsRead.mutate(emailId);
    }
  }, [email?.status, emailId, markAsRead]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleToggleStar = useCallback(() => {
    if (email) {
      toggleStar.mutate({ id: emailId, is_starred: !email.is_starred });
    }
  }, [email, emailId, toggleStar]);

  const handleDelete = useCallback(() => {
    if (email?.folder === 'TRASH') {
      deleteEmail.mutate({ id: emailId, permanent: true });
    } else {
      moveToFolder.mutate({ id: emailId, folder: 'TRASH' });
    }
    router.push(routes.email.home);
  }, [email, emailId, deleteEmail, moveToFolder, router]);

  const handleArchive = useCallback(() => {
    moveToFolder.mutate({ id: emailId, folder: 'ARCHIVE' });
    router.push(routes.email.home);
  }, [emailId, moveToFolder, router]);

  const handleReply = useCallback(() => {
    // TODO: Navigate to compose with reply context
    router.push(routes.email.compose);
  }, [router]);

  const handleForward = useCallback(() => {
    // TODO: Navigate to compose with forward context
    router.push(routes.email.compose);
  }, [router]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const dateLocale = locale === 'de' ? de : enUS;
    const formatString =
      locale === 'de'
        ? "EEEE, d. MMMM yyyy 'um' HH:mm 'Uhr'"
        : "EEEE, MMMM d, yyyy 'at' h:mm a";
    return format(date, formatString, { locale: dateLocale });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-180px)] items-center justify-center">
        <Spinner color="primary" size="lg" variant="dots" />
      </div>
    );
  }

  if (error || !email) {
    return (
      <div className="flex h-[calc(100vh-180px)] flex-col items-center justify-center gap-4">
        <p className="text-gray-500">{t('errors.emailNotFound')}</p>
        <Button onClick={handleBack} variant="outline">
          {tCommon('back')}
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex h-[calc(100vh-180px)] flex-col rounded-lg border border-gray-200 bg-gray-0"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleBack}
            className="text-gray-600 hover:text-gray-900"
          >
            <PiArrowLeft className="h-5 w-5" />
          </ActionIcon>
          <span className="text-sm font-medium text-gray-700">{tCommon('back')}</span>
        </div>

        <div className="flex items-center gap-1">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleArchive}
            title="Archivieren"
            className="text-gray-500 hover:text-gray-700"
          >
            <PiArchive className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleDelete}
            title={t('preview.delete')}
            className="text-gray-500 hover:text-red-600"
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            onClick={handleToggleStar}
            title={email.is_starred ? t('preview.unstar') : t('preview.star')}
            className={cn(
              'hover:text-yellow-500',
              email.is_starred ? 'text-yellow-500' : 'text-gray-500'
            )}
          >
            {email.is_starred ? (
              <PiStarFill className="h-4 w-4" />
            ) : (
              <PiStar className="h-4 w-4" />
            )}
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            title={t('preview.moreOptions')}
            className="text-gray-500 hover:text-gray-700"
          >
            <PiDotsThreeVertical className="h-4 w-4" />
          </ActionIcon>
        </div>
      </div>

      {/* Email Content */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {/* Subject */}
        <h1 className="mb-4 text-xl font-semibold text-gray-900">
          {email.subject}
        </h1>

        {/* Labels */}
        {email.labels && email.labels.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {email.labels.map((label) => (
              <Badge
                key={label.id}
                size="sm"
                variant="flat"
                className={cn(
                  'text-xs',
                  label.color ? `bg-${label.color}` : 'bg-gray-200'
                )}
              >
                {label.name}
              </Badge>
            ))}
          </div>
        )}

        {/* Sender Info */}
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-gray-0">
            {email.from.name
              ? email.from.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)
              : email.from.email.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">
                  {email.from.name || email.from.email}
                </p>
                <p className="text-sm text-gray-500">{email.from.email}</p>
              </div>
              <p className="text-xs text-gray-500">
                {email.received_at
                  ? formatDate(email.received_at)
                  : formatDate(email.created_at)}
              </p>
            </div>
            <div className="mt-1 text-sm text-gray-600">
              <span className="text-gray-500">{t('compose.to')}: </span>
              {email.to.map((r) => r.name || r.email).join(', ')}
            </div>
            {email.cc && email.cc.length > 0 && (
              <div className="text-sm text-gray-600">
                <span className="text-gray-500">{t('compose.cc')}: </span>
                {email.cc.map((r) => r.name || r.email).join(', ')}
              </div>
            )}
          </div>
        </div>

        {/* Email Body */}
        <div className="prose prose-sm max-w-none">
          {email.body_html ? (
            <div
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(email.body_html || ''),
              }}
            />
          ) : (
            <div className="whitespace-pre-wrap">{email.body_text}</div>
          )}
        </div>

        {/* Attachments */}
        {email.attachments && email.attachments.length > 0 && (
          <div className="mt-6 border-t border-gray-200 pt-4">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
              <PiPaperclip className="h-4 w-4" />
              {t('preview.attachments')} ({email.attachments.length})
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {email.attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-700">
                      {attachment.filename}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(attachment.size)}
                    </p>
                  </div>
                  {attachment.url && (
                    <a
                      href={attachment.url}
                      download
                      className="ml-2 flex h-7 w-7 items-center justify-center rounded text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary"
                    >
                      <PiDownloadSimple className="h-4 w-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center gap-2 border-t border-gray-200 px-4 py-3">
        <Button
          onClick={handleReply}
          variant="outline"
          className="flex-1 sm:flex-none"
        >
          <PiArrowBendUpLeft className="me-2 h-4 w-4" />
          {t('preview.reply')}
        </Button>
        <Button
          onClick={handleForward}
          variant="outline"
          className="flex-1 sm:flex-none"
        >
          <PiArrowBendUpRight className="me-2 h-4 w-4" />
          {t('preview.forward')}
        </Button>
      </div>
    </motion.div>
  );
}
