'use client';

import { useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Spinner } from '@heroui/react';
import { Button, Badge } from 'rizzui';
import SimpleBar from '@/components/ui/simplebar';
import { ActionIcon } from '@/components/ui/action-icon';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import {
  useScheduledEmails,
  useCancelScheduledEmail,
} from '@/hooks/api/use-scheduled-emails';
import { useEmailAccounts } from '@/hooks/api/use-email-accounts';
import { TScheduledEmail } from '@/data/api/email';
import {
  PiClockCountdown,
  PiPencilSimple,
  PiTrash,
  PiCalendarBlank,
  PiEnvelopeSimple,
  PiGear,
} from 'react-icons/pi';

/**
 * Scheduled Emails Page
 *
 * Displays emails that have been scheduled to be sent at a future date/time.
 * Users can view, edit, or cancel scheduled emails from this page.
 */
export default function EmailScheduledPage() {
  const router = useRouter();
  const t = useTranslations('email');
  const locale = useLocale();

  // Fetch scheduled emails
  const { data: scheduledData, isLoading, error } = useScheduledEmails();

  // Fetch email accounts to check if configured
  const { data: accounts, isLoading: isLoadingAccounts } = useEmailAccounts();

  // Cancel scheduled email mutation
  const cancelScheduled = useCancelScheduledEmail();

  // Check if email is configured
  const isEmailConfigured = accounts && accounts.length > 0;

  // Format scheduled date/time
  const formatScheduledDate = useCallback((dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      return t('scheduled.inMinutes', { count: Math.max(1, diffMinutes) });
    } else if (diffHours < 24) {
      return t('scheduled.inHours', { count: diffHours });
    } else if (diffDays < 7) {
      return t('scheduled.inDays', { count: diffDays });
    }

    const dateLocale = locale === 'de' ? de : enUS;
    const formatString =
      locale === 'de'
        ? "EEEE, d. MMMM 'um' HH:mm 'Uhr'"
        : "EEEE, MMMM d 'at' h:mm a";
    return format(date, formatString, { locale: dateLocale });
  }, [t, locale]);

  // Handle cancel scheduled email
  const handleCancel = useCallback(
    (id: string) => {
      cancelScheduled.mutate(id);
    },
    [cancelScheduled]
  );

  // Handle edit scheduled email
  const handleEdit = useCallback(
    (id: string) => {
      // Navigate to compose page with the scheduled email data
      router.push(`${routes.email.compose}?edit=${id}`);
    },
    [router]
  );

  // Get status badge color
  const getStatusBadgeColor = (status: string): 'success' | 'warning' | 'danger' | 'secondary' => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'SENT':
        return 'success';
      case 'FAILED':
        return 'danger';
      case 'CANCELLED':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  // Build page header
  const pageHeader = useMemo(
    () => ({
      title: t('scheduled.title'),
      breadcrumb: [
        { name: t('breadcrumb.home'), href: '/' },
        { name: t('breadcrumb.apps') },
        { name: t('title'), href: routes.email.home },
        { name: t('scheduled.title') },
      ],
    }),
    [t]
  );

  // Show loading state while checking accounts
  if (isLoadingAccounts) {
    return (
      <div className="@container">
        <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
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
        <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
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
      </div>
    );
  }

  // Transform scheduled emails data
  const scheduledEmails = scheduledData?.data || [];

  return (
    <div className="@container">
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Button
          variant="outline"
          onClick={() => router.push(routes.email.home)}
        >
          {t('scheduled.backToInbox')}
        </Button>
      </PageHeader>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg border border-gray-200 bg-gray-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <PiClockCountdown className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-gray-900">
              {t('scheduled.title')}
            </h2>
            {scheduledEmails.length > 0 && (
              <Badge size="sm" variant="flat" className="bg-primary/10 text-primary">
                {scheduledEmails.length}
              </Badge>
            )}
          </div>
        </div>

        {/* Content */}
        <SimpleBar className="max-h-[calc(100vh-300px)]">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Spinner color="primary" size="lg" variant="dots" />
            </div>
          ) : error ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <p className="text-red-500">{t('errors.loadFailed')}</p>
            </div>
          ) : scheduledEmails.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {scheduledEmails.map((email: TScheduledEmail) => (
                <motion.div
                  key={email.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="group flex items-center justify-between border-b border-gray-200 px-4 py-4 transition-colors hover:bg-gray-50"
                >
                  <div className="flex-1 min-w-0">
                    {/* Recipients */}
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">
                        {t('compose.to')}:
                      </span>
                      <span className="truncate text-sm text-gray-600">
                        {email.to?.map((r) => r.email).join(', ')}
                      </span>
                    </div>

                    {/* Subject */}
                    <p className="mb-2 truncate font-medium text-gray-900">
                      {email.subject || t('scheduled.noSubject')}
                    </p>

                    {/* Scheduled time and status */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <PiCalendarBlank className="h-4 w-4" />
                        <span>{formatScheduledDate(email.scheduled_for)}</span>
                      </div>
                      <Badge
                        size="sm"
                        variant="flat"
                        color={getStatusBadgeColor(email.status)}
                      >
                        {t(`scheduled.status.${email.status.toLowerCase()}`)}
                      </Badge>
                    </div>
                  </div>

                  {/* Actions */}
                  {email.status === 'PENDING' && (
                    <div className="ml-4 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <ActionIcon
                        variant="text"
                        size="sm"
                        onClick={() => handleEdit(email.id)}
                        title={t('scheduled.edit')}
                        className="text-gray-500 hover:text-primary"
                      >
                        <PiPencilSimple className="h-4 w-4" />
                      </ActionIcon>
                      <ActionIcon
                        variant="text"
                        size="sm"
                        onClick={() => handleCancel(email.id)}
                        title={t('scheduled.cancel')}
                        className="text-gray-500 hover:text-red-600"
                        disabled={cancelScheduled.isPending}
                      >
                        <PiTrash className="h-4 w-4" />
                      </ActionIcon>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center p-8 text-center">
              <div className="mb-4 rounded-full bg-gray-100 p-4">
                <PiClockCountdown className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="mb-1 font-medium text-gray-900">
                {t('scheduled.noScheduled')}
              </h3>
              <p className="max-w-sm text-sm text-gray-500">
                {t('scheduled.noScheduledDescription')}
              </p>
            </div>
          )}
        </SimpleBar>
      </motion.div>
    </div>
  );
}
