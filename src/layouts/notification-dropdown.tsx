'use client';

import { RefObject, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, parseISO, isValid } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { Popover } from '@/components/ui/popover';
import { Title, Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { useMedia } from '@/hooks/use-media';
import SimpleBar from '@/components/ui/simplebar';
import { resolveNotificationUrl } from '@/utils/resolve-notification-url';
import {
  PiCheck,
  PiTrash,
  PiX,
  PiWarningCircle,
  PiFileText,
  PiCalendarCheck,
  PiCurrencyDollar,
  PiStudent,
  PiChalkboardTeacher,
  PiBookOpen,
  PiNotePencil,
  PiGear,
  PiInfo,
  PiShieldWarning,
} from 'react-icons/pi';
import { EmptyBoxIcon, Loader } from 'rizzui';
import { useCommonTranslation } from '@/hooks/use-translation';
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
  NOTIFICATION_KEYS,
} from '@/hooks/use-notifications';
import {
  Notification,
  NotificationPriority,
  NotificationType,
  NotificationsResponse,
} from '@/types/notifications';
import { ActionIcon } from '@/components/ui/action-icon';
import cn from '@/utils/class-names';
import { useLocale } from 'next-intl';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { routes } from '@/config/routes';

const locales = { de, en: enUS };

// Helper to resolve notification text that may be a translation key
// Backend stores keys like "security.new_location_login_title" for translatable notifications
function resolveNotificationText(
  text: string,
  metadata: Record<string, any> | undefined,
  t: any
): string {
  // Check if text looks like a translation key (e.g., "security.some_key")
  if (/^[a-z]+\.[a-z_]+$/i.test(text)) {
    const translated = t(text, metadata ?? {});
    // next-intl returns the key itself if not found — fall back to raw text
    if (translated !== text) return translated;
  }
  return text;
}

// Helper function to get translated priority label
function getPriorityLabel(priority: NotificationPriority, t: any): string {
  switch (priority) {
    case NotificationPriority.URGENT:
      return t('notificationSystem.priority.urgent');
    case NotificationPriority.HIGH:
      return t('notificationSystem.priority.high');
    case NotificationPriority.LOW:
      return t('notificationSystem.priority.low');
    case NotificationPriority.NORMAL:
    default:
      return t('notificationSystem.priority.normal');
  }
}

// Helper function to get notification icon based on type
function getNotificationIcon(type: NotificationType) {
  const iconClasses = 'h-5 w-5';

  switch (type) {
    case NotificationType.SUCCESS:
      return <PiCheck className={cn(iconClasses, 'text-green-600')} />;
    case NotificationType.ERROR:
      return <PiX className={cn(iconClasses, 'text-red-600')} />;
    case NotificationType.WARNING:
      return <PiWarningCircle className={cn(iconClasses, 'text-orange-600')} />;
    case NotificationType.DOCUMENT:
      return <PiFileText className={cn(iconClasses, 'text-blue-600')} />;
    case NotificationType.APPOINTMENT:
      return <PiCalendarCheck className={cn(iconClasses, 'text-purple-600')} />;
    case NotificationType.PAYMENT:
      return <PiCurrencyDollar className={cn(iconClasses, 'text-green-600')} />;
    case NotificationType.STUDENT:
      return <PiStudent className={cn(iconClasses, 'text-indigo-600')} />;
    case NotificationType.INSTRUCTOR:
      return (
        <PiChalkboardTeacher className={cn(iconClasses, 'text-teal-600')} />
      );
    case NotificationType.COURSE:
      return <PiBookOpen className={cn(iconClasses, 'text-violet-600')} />;
    case NotificationType.EXAM:
      return <PiNotePencil className={cn(iconClasses, 'text-pink-600')} />;
    case NotificationType.SYSTEM:
      return <PiGear className={cn(iconClasses, 'text-gray-600')} />;
    case NotificationType.SECURITY_ALERT:
      return <PiShieldWarning className={cn(iconClasses, 'text-red-600')} />;
    case NotificationType.INFO:
    default:
      return <PiInfo className={cn(iconClasses, 'text-blue-500')} />;
  }
}

// Helper function to get badge color based on priority
function getPriorityColor(
  priority: NotificationPriority
): 'primary' | 'secondary' | 'danger' | 'warning' {
  switch (priority) {
    case NotificationPriority.URGENT:
      return 'danger';
    case NotificationPriority.HIGH:
      return 'warning';
    case NotificationPriority.LOW:
      return 'secondary';
    case NotificationPriority.NORMAL:
    default:
      return 'primary';
  }
}

function NotificationsList({ onClose }: { onClose: () => void }) {
  const { t } = useCommonTranslation();
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Get date-fns locale based on app locale
  const dateFnsLocale = useMemo(
    () => locales[locale as keyof typeof locales] || de,
    [locale]
  );

  // Fetch only the first 10 notifications — no infinite scroll in the popup
  const { data, isLoading, isError } = useNotifications({
    page: 1,
    pageSize: 10,
    is_archived: false,
  });

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  const queryKey = NOTIFICATION_KEYS.list({ page: 1, pageSize: 10, is_archived: false });
  const allNotifications = data?.data?.notifications ?? [];

  const hasUnread = allNotifications.some((n) => !n.is_read);

  const handleMarkAsRead = async (notification: Notification) => {
    if (!notification.is_read) {
      // Optimistically update the notification list and unread count
      queryClient.setQueryData<NotificationsResponse>(queryKey, (old) => {
        if (!old?.data?.notifications) return old as NotificationsResponse;
        return {
          ...old,
          data: {
            ...old.data,
            notifications: old.data.notifications.map((n) =>
              n.id === notification.id ? { ...n, is_read: true } : n
            ),
          },
        };
      });
      queryClient.setQueryData<number>(
        NOTIFICATION_KEYS.unreadCount(),
        (oldCount) => Math.max(0, (oldCount ?? 1) - 1)
      );
      try {
        await markAsReadMutation.mutateAsync(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
        // Revert on error
        queryClient.setQueryData<NotificationsResponse>(queryKey, (old) => {
          if (!old?.data?.notifications) return old as NotificationsResponse;
          return {
            ...old,
            data: {
              ...old.data,
              notifications: old.data.notifications.map((n) =>
                n.id === notification.id ? { ...n, is_read: false } : n
              ),
            },
          };
        });
        queryClient.setQueryData<number>(
          NOTIFICATION_KEYS.unreadCount(),
          (oldCount) => (oldCount ?? 0) + 1
        );
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    if (hasUnread) {
      const previousData = queryClient.getQueryData<NotificationsResponse>(queryKey);
      const previousCount = queryClient.getQueryData<number>(NOTIFICATION_KEYS.unreadCount());

      // Optimistically mark all as read
      queryClient.setQueryData<NotificationsResponse>(queryKey, (old) => {
        if (!old?.data?.notifications) return old as NotificationsResponse;
        return {
          ...old,
          data: {
            ...old.data,
            notifications: old.data.notifications.map((n) => ({ ...n, is_read: true })),
          },
        };
      });
      queryClient.setQueryData<number>(NOTIFICATION_KEYS.unreadCount(), 0);

      try {
        await markAllAsReadMutation.mutateAsync();
      } catch (error) {
        console.error('Failed to mark all notifications as read:', error);
        // Revert on error
        if (previousData) queryClient.setQueryData(queryKey, previousData);
        if (previousCount !== undefined)
          queryClient.setQueryData(NOTIFICATION_KEYS.unreadCount(), previousCount);
      }
    }
  };

  const handleDeleteNotification = async (
    e: React.MouseEvent,
    notificationId: string
  ) => {
    e.stopPropagation();
    const previousData = queryClient.getQueryData<NotificationsResponse>(queryKey);

    // Optimistically remove from list
    queryClient.setQueryData<NotificationsResponse>(queryKey, (old) => {
      if (!old?.data?.notifications) return old as NotificationsResponse;
      return {
        ...old,
        data: {
          ...old.data,
          notifications: old.data.notifications.filter((n) => n.id !== notificationId),
        },
      };
    });

    try {
      await deleteNotificationMutation.mutateAsync(notificationId);
    } catch (error) {
      console.error('Failed to delete notification:', error);
      // Revert on error
      if (previousData) queryClient.setQueryData(queryKey, previousData);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    const url = resolveNotificationUrl(notification);
    if (url) {
      if (!notification.is_read) handleMarkAsRead(notification);
      onClose();
      router.push(url);
    }
  };

  // Calculate dynamic height based on notification count
  const getMaxHeight = () => {
    const count = allNotifications.length;
    if (count === 0) return '200px';
    if (count <= 3) return `${count * 90}px`;
    if (count <= 5) return '400px';
    return '520px';
  };

  return (
    <div className="w-[320px] text-left sm:w-[360px] 2xl:w-[420px] rtl:text-right">
      <div className="mb-3 flex items-center justify-between ps-6">
        <Title as="h5">{t('notifications.label')}</Title>
        <CheckboxComponent
          value={!hasUnread && allNotifications.length > 0}
          isDisabled={!hasUnread}
          label={t('markAllAsRead')}
          checked={!hasUnread && allNotifications.length > 0}
          onChange={handleMarkAllAsRead}
          className="!cursor-pointer"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader color="primary" size="lg" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <Text className="text-red-500">
            {(t as any)('notificationSystem.failedToLoad')}
          </Text>
        </div>
      ) : (
        <SimpleBar style={{ maxHeight: getMaxHeight() }}>
          <div className="grid grid-cols-1 gap-1 ps-4">
            {allNotifications.length ? (
              <>
                <AnimatePresence mode="popLayout">
                  {allNotifications.map((notification) => (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{
                        opacity: 0,
                        x: 100,
                        height: 0,
                        marginBottom: 0,
                        transition: {
                          duration: 0.3,
                          ease: 'easeInOut',
                        },
                      }}
                      transition={{ duration: 0.2 }}
                      layout
                      onClick={() => handleNotificationClick(notification)}
                      className={cn(
                        'group grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 rounded-md border-1 border-gray-100 bg-gray-50 px-2 py-2 pe-3 transition-colors hover:bg-gray-100',
                        !notification.is_read &&
                          'bg-gray-50/50 hover:bg-gray-100/80 dark:bg-gray-100/10 dark:hover:bg-gray-100/80',
                        resolveNotificationUrl(notification) && 'cursor-pointer'
                      )}
                    >
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-gray-100/70 p-1 dark:bg-gray-50/50">
                        {getNotificationIcon(notification.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-start justify-between gap-2">
                          <Title
                            as="h6"
                            className="truncate text-sm font-semibold leading-tight"
                          >
                            {resolveNotificationText(notification.title, notification.metadata, t)}
                          </Title>
                        </div>

                        <Text className="mb-1 line-clamp-2 text-xs text-gray-600 dark:text-gray-400">
                          {resolveNotificationText(notification.message, notification.metadata, t)}
                        </Text>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {notification.created_at && isValid(parseISO(notification.created_at))
                              ? formatDistanceToNow(
                                  parseISO(notification.created_at),
                                  { addSuffix: true, locale: dateFnsLocale }
                                )
                              : '-'}
                          </span>
                          {notification.priority !==
                            NotificationPriority.NORMAL && (
                            <Badge
                              size="sm"
                              color={getPriorityColor(notification.priority)}
                              className="text-xs"
                            >
                              {getPriorityLabel(notification.priority, t)}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex flex-col items-center justify-between gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <CheckboxComponent
                          checked={notification.is_read}
                          isDisabled={notification.is_read}
                          value={!hasUnread && allNotifications.length > 0}
                          onChange={() => handleMarkAsRead(notification)}
                          className="scale-90 !cursor-pointer"
                        />

                        <ActionIcon
                          size="sm"
                          variant="text"
                          onClick={(e) =>
                            handleDeleteNotification(e, notification.id)
                          }
                          className="opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          <PiTrash className="h-4 w-4" />
                        </ActionIcon>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

              </>
            ) : (
              <div className="flex w-full flex-col items-center justify-center gap-3 py-16">
                <EmptyBoxIcon />
                <p>{t('noData')}</p>
              </div>
            )}
          </div>
        </SimpleBar>
      )}

      {/* View All link — show when there are more than 9 notifications in the database */}
      {allNotifications.length >= 10 && (
        <div className="mt-3 border-t border-gray-200 pt-3 text-center">
          <Link
            href={routes.notifications}
            onClick={onClose}
            className="text-sm font-medium text-gray-900 hover:text-primary"
          >
            {t('viewAll')}
          </Link>
        </div>
      )}
    </div>
  );
}

export default function NotificationDropdown({
  children,
}: {
  children: JSX.Element & { ref?: RefObject<any> };
}) {
  const isMobile = useMedia('(max-width: 480px)', false);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      content={() => <NotificationsList onClose={() => setIsOpen(false)} />}
      shadow="sm"
      placement={isMobile ? 'bottom' : 'bottom-end'}
      className="z-50 px-0 pb-4 pe-6 pt-5 dark:bg-gray-30 [&>svg]:hidden [&>svg]:dark:fill-gray-100 sm:[&>svg]:inline-flex"
    >
      {children}
    </Popover>
  );
}
