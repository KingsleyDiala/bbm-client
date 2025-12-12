'use client';

import { RefObject, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/de';
import 'dayjs/locale/en';
import { Popover } from '@/components/ui/popover';
import { Title, Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useMedia } from '@/hooks/use-media';
import SimpleBar from '@/components/ui/simplebar';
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
} from 'react-icons/pi';
import { EmptyBoxIcon, Loader } from 'rizzui';
import { useCommonTranslation } from '@/hooks/use-translation';
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
} from '@/hooks/use-notifications';
import {
  Notification,
  NotificationPriority,
  NotificationType,
} from '@/types/notifications';
import { ActionIcon } from '@/components/ui/action-icon';
import cn from '@/utils/class-names';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

dayjs.extend(relativeTime);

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

function NotificationsList({
  setIsOpen,
}: {
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { t } = useCommonTranslation();
  const router = useRouter();
  const locale = useLocale();
  const observerTarget = useRef<HTMLDivElement>(null);

  const [page, setPage] = useState(1);
  const [allNotifications, setAllNotifications] = useState<Notification[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // Set dayjs locale based on app locale
  useEffect(() => {
    dayjs.locale(locale);
  }, [locale]);

  // Fetch notifications with filters for unread, non-archived, paginated
  const { data, isLoading, isError, isFetching } = useNotifications({
    page,
    pageSize: 15,
    is_archived: false,
  });

  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();
  const deleteNotificationMutation = useDeleteNotification();

  // Update notifications list when new data arrives
  useEffect(() => {
    if (data?.data?.notifications) {
      setAllNotifications((prev) => {
        const newNotifications = data.data.notifications;
        // Avoid duplicates
        const existingIds = new Set(prev.map((n) => n.id));
        const uniqueNew = newNotifications.filter(
          (n) => !existingIds.has(n.id)
        );
        return [...prev, ...uniqueNew];
      });
      setHasMore(data.data.pagination?.hasMore ?? false);
    }
  }, [data]);

  // Reset on unmount/close
  useEffect(() => {
    return () => {
      setPage(1);
      setAllNotifications([]);
      setHasMore(true);
    };
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isFetching) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isFetching]);

  const hasUnread = allNotifications.some((n) => !n.is_read);

  const handleNotificationClick = async (notification: Notification) => {
    try {
      // Mark as read if not already
      if (!notification.is_read) {
        await markAsReadMutation.mutateAsync(notification.id);
      }

      // Navigate if action URL exists
      if (notification.action_url) {
        router.push(notification.action_url);
        setIsOpen(false);
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      // Still allow navigation even if marking as read fails
      if (notification.action_url) {
        router.push(notification.action_url);
        setIsOpen(false);
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    if (hasUnread) {
      try {
        await markAllAsReadMutation.mutateAsync();
      } catch (error) {
        console.error('Failed to mark all notifications as read:', error);
      }
    }
  };

  const handleDeleteNotification = async (
    e: React.MouseEvent,
    notificationId: string
  ) => {
    e.stopPropagation();

    // Optimistically remove from UI first
    setAllNotifications((prev) => prev.filter((n) => n.id !== notificationId));

    try {
      await deleteNotificationMutation.mutateAsync(notificationId);
    } catch (error) {
      console.error('Failed to delete notification:', error);
      // Optionally: restore the notification on error
      // For now, we keep it removed from UI even if API fails
      // You can uncomment below to restore on error:
      // setAllNotifications((prev) => [...prev, notification]);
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
        <Title as="h5">{t('notifications')}</Title>
        <Checkbox
          disabled={!hasUnread || markAllAsReadMutation.isLoading}
          label={t('markAllAsRead')}
          checked={false}
          onChange={handleMarkAllAsRead}
        />
      </div>

      {isLoading && page === 1 ? (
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
          <div className="grid cursor-pointer grid-cols-1 gap-1 ps-4">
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
                        'group grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 rounded-md px-2 py-2 pe-3 transition-colors hover:bg-gray-100 dark:hover:bg-gray-50',
                        !notification.is_read &&
                          'bg-gray-50/50 dark:bg-gray-100/10'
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
                            {notification.title}
                          </Title>
                        </div>

                        <Text className="mb-1 line-clamp-2 text-xs text-gray-600 dark:text-gray-400">
                          {notification.message}
                        </Text>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {/* @ts-ignore */}
                            {dayjs(notification.created_at).fromNow()}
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

                      <div className="flex flex-col items-center justify-between gap-1">
                        {notification.is_read ? (
                          <span className="inline-block rounded-full bg-gray-100 p-0.5 dark:bg-gray-50">
                            <PiCheck className="h-auto w-[9px]" />
                          </span>
                        ) : (
                          <Badge
                            renderAsDot
                            size="lg"
                            color={getPriorityColor(notification.priority)}
                            className="scale-90"
                          />
                        )}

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

                {/* Loading indicator for infinite scroll */}
                {hasMore && (
                  <div
                    ref={observerTarget}
                    className="flex items-center justify-center py-4"
                  >
                    {isFetching && <Loader color="primary" size="sm" />}
                  </div>
                )}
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
      content={() => <NotificationsList setIsOpen={setIsOpen} />}
      shadow="sm"
      placement={isMobile ? 'bottom' : 'bottom-end'}
      className="z-50 px-0 pb-4 pe-6 pt-5 dark:bg-gray-30 [&>svg]:hidden [&>svg]:dark:fill-gray-100 sm:[&>svg]:inline-flex"
    >
      {children}
    </Popover>
  );
}
