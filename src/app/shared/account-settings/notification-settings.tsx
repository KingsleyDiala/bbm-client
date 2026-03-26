'use client';

import { useMemo, useState, useCallback, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useTranslations } from 'next-intl';
import { PiCalendar, PiMegaphone, PiGlobe } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import SwitchComponent from '@/components/ui/switch-component';
import cn from '@/utils/class-names';
import HorizontalFormBlockWrapper from './horiozontal-block';
import { NotificationSettingsSkeleton } from './notification-settings-skeleton';
import { useNotificationPreferences } from '@/hooks/use-notification-preferences';
import { useWebPush } from '@/hooks/use-web-push';
import { useAuth } from '@/hooks/use-auth';
import type { NotificationType } from '@/types/notification-preferences';

/** User category for role-specific translations */
type UserCategory = 'admin' | 'instructor' | 'student';

// ============================================================
// Channel Toggle Chips
// ============================================================

interface ChannelToggleChipsProps {
  emailEnabled: boolean;
  inappEnabled: boolean;
  pushEnabled: boolean;
  masterEmailDisabled: boolean;
  masterInappDisabled: boolean;
  masterPushDisabled: boolean;
  onEmailChange: (enabled: boolean) => void;
  onInappChange: (enabled: boolean) => void;
  onPushChange: (enabled: boolean) => void;
  isUpdating: boolean;
}

/**
 * Individual channel toggle chips — each channel can be toggled independently
 */
function ChannelToggleChips({
  emailEnabled,
  inappEnabled,
  pushEnabled,
  masterEmailDisabled,
  masterInappDisabled,
  masterPushDisabled,
  onEmailChange,
  onInappChange,
  onPushChange,
  isUpdating,
}: ChannelToggleChipsProps) {
  const t = useTranslations('common.account.settings.notificationSettings');

  const channels = [
    {
      key: 'inapp',
      label: t('channelOptions.inapp'),
      enabled: inappEnabled && !masterInappDisabled,
      disabled: masterInappDisabled,
      onChange: () => onInappChange(!inappEnabled),
    },
    {
      key: 'email',
      label: t('channelOptions.email'),
      enabled: emailEnabled && !masterEmailDisabled,
      disabled: masterEmailDisabled,
      onChange: () => onEmailChange(!emailEnabled),
    },
    {
      key: 'push',
      label: t('channelOptions.push'),
      enabled: pushEnabled && !masterPushDisabled,
      disabled: masterPushDisabled,
      onChange: () => onPushChange(!pushEnabled),
    },
  ];

  return (
    <div className="inline-flex gap-1">
      {channels.map((channel) => (
        <Button
          {...{
            color: channel.enabled ? 'primary' : 'DEFAULT',
          }}
          key={channel.key}
          variant={channel.enabled ? 'solid' : 'outline'}
          onClick={channel.onChange}
          disabled={isUpdating || channel.disabled}
          className={cn(
            'min-w-[60px]',
            (isUpdating || channel.disabled) && 'cursor-not-allowed opacity-50'
          )}
        >
          {channel.label}
        </Button>
      ))}
    </div>
  );
}

// ============================================================
// Notification Type Row
// ============================================================

interface NotificationTypeRowProps {
  notificationType: NotificationType;
  userCategory: UserCategory;
  emailEnabled: boolean;
  inappEnabled: boolean;
  pushEnabled: boolean;
  masterEmailDisabled: boolean;
  masterInappDisabled: boolean;
  masterPushDisabled: boolean;
  onEmailChange: (enabled: boolean) => void;
  onInappChange: (enabled: boolean) => void;
  onPushChange: (enabled: boolean) => void;
  isUpdating: boolean;
  isPlatformType?: boolean;
}

function NotificationTypeRow({
  notificationType,
  userCategory,
  emailEnabled,
  inappEnabled,
  pushEnabled,
  masterEmailDisabled,
  masterInappDisabled,
  masterPushDisabled,
  onEmailChange,
  onInappChange,
  onPushChange,
  isUpdating,
  isPlatformType = false,
}: NotificationTypeRowProps) {
  const t = useTranslations('common.account.settings.notificationSettings');

  const titleKey = isPlatformType
    ? `platform.${notificationType}.title`
    : `lessonReminders.${notificationType}.${userCategory}.title`;
  const descriptionKey = isPlatformType
    ? `platform.${notificationType}.description`
    : `lessonReminders.${notificationType}.${userCategory}.description`;

  return (
    <div className="flex items-center justify-between border-b border-gray-300 py-6 last:border-none last:pb-0">
      <div className="flex-1 space-y-1">
        <Text className="text-sm font-medium text-gray-900">
          {t(titleKey)}
        </Text>
        <Text className="text-sm text-gray-500">{t(descriptionKey)}</Text>
      </div>
      <ChannelToggleChips
        emailEnabled={emailEnabled}
        inappEnabled={inappEnabled}
        pushEnabled={pushEnabled}
        masterEmailDisabled={masterEmailDisabled}
        masterInappDisabled={masterInappDisabled}
        masterPushDisabled={masterPushDisabled}
        onEmailChange={onEmailChange}
        onInappChange={onInappChange}
        onPushChange={onPushChange}
        isUpdating={isUpdating}
      />
    </div>
  );
}

// ============================================================
// Notification Section
// ============================================================

interface NotificationSectionProps {
  titleKey: string;
  descriptionKey?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function NotificationSection({
  titleKey,
  descriptionKey,
  icon,
  children,
}: NotificationSectionProps) {
  const t = useTranslations('common.account.settings.notificationSettings');

  return (
    <HorizontalFormBlockWrapper
      title={
        <div className="flex items-center gap-2">
          <span className="text-gray-600">{icon}</span>
          <span>{t(titleKey)}</span>
        </div>
      }
      description={descriptionKey ? t(descriptionKey) : undefined}
      descriptionClassName="max-w-[344px]"
    >
      <div className="col-span-2">{children}</div>
    </HorizontalFormBlockWrapper>
  );
}

// ============================================================
// Browser Push Section
// ============================================================

function BrowserPushSection() {
  const t = useTranslations('common.account.settings.notificationSettings');
  const {
    isSupported,
    permission,
    isSubscribed,
    subscribe,
    unsubscribe,
    isMutating,
    subscribeError,
    errorReason,
    isVapidError,
  } = useWebPush();

  // SSR-safe: initialise to true, sync from localStorage after mount to avoid hydration mismatch
  const [showForeground, setShowForeground] = useState(true);
  useEffect(() => {
    setShowForeground(localStorage.getItem('web-push-foreground') !== 'false');
  }, []);

  const handleForegroundToggle = useCallback(() => {
    const newValue = !showForeground;
    setShowForeground(newValue);
    localStorage.setItem('web-push-foreground', String(newValue));
  }, [showForeground]);

  /** Get a specific error message based on the failure reason */
  const getErrorMessage = useCallback(
    (reason: string | null): string => {
      switch (reason) {
        case 'vapid_not_available':
          return t('browserPush.errorVapidNotAvailable');
        case 'sw_not_registered':
          return t('browserPush.errorSwNotRegistered');
        case 'push_subscribe_failed':
        case 'backend_failed':
          return t('browserPush.errorPushFailed');
        default:
          return t('browserPush.subscribeError');
      }
    },
    [t]
  );

  const handleSubscribeToggle = useCallback(async () => {
    if (isSubscribed) {
      await unsubscribe();
    } else {
      await subscribe();
    }
  }, [isSubscribed, subscribe, unsubscribe, permission]);

  // Show a toast when subscribeError changes to true with specific reason
  useEffect(() => {
    if (subscribeError && errorReason) {
      toast.error(getErrorMessage(errorReason));
    }
  }, [subscribeError, errorReason, getErrorMessage]);

  // Status badge
  const statusBadge = useMemo(() => {
    if (!isSupported) {
      return {
        label: t('browserPush.notSupported'),
        className: 'bg-gray-100 text-gray-500',
      };
    }
    if (isVapidError) {
      return {
        label: t('browserPush.serverNotConfigured'),
        className:
          'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
      };
    }
    if (permission === 'denied') {
      return {
        label: t('browserPush.blocked'),
        className:
          'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300',
      };
    }
    if (isSubscribed) {
      return {
        label: t('browserPush.active'),
        className:
          'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-300',
      };
    }
    return null;
  }, [isSupported, isVapidError, permission, isSubscribed, t]);

  return (
    <HorizontalFormBlockWrapper
      title={
        <div className="flex items-center gap-2">
          <span className="text-gray-600">
            <PiGlobe className="h-5 w-5" />
          </span>
          <span>{t('browserPush.title')}</span>
          {statusBadge && (
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-medium',
                statusBadge.className
              )}
            >
              {statusBadge.label}
            </span>
          )}
        </div>
      }
      description={t('browserPush.description')}
      descriptionClassName="max-w-[344px]"
    >
      <div className="col-span-2 space-y-4">
        {/* Enable/Disable toggle */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Text className="text-sm font-medium text-gray-900">
              {isSubscribed
                ? t('browserPush.disable')
                : t('browserPush.enable')}
            </Text>
            {permission === 'denied' && (
              <Text className="text-xs text-amber-600 dark:text-amber-400">
                {t('browserPush.blockedHelp')}
              </Text>
            )}
            {!isSupported && (
              <Text className="text-xs text-gray-400">
                {t('browserPush.notSupportedHelp')}
              </Text>
            )}
            {isSupported && isVapidError && (
              <Text className="text-xs text-amber-600 dark:text-amber-400">
                {t('browserPush.errorVapidNotAvailable')}
              </Text>
            )}
          </div>
          <SwitchComponent
            isSelected={isSubscribed}
            onValueChange={handleSubscribeToggle}
            isDisabled={!isSupported || permission === 'denied' || isMutating || isVapidError}
          />
        </div>

        {/* Foreground behavior toggle — only show when subscribed */}
        {isSubscribed && (
          <div className="flex items-center justify-between border-t border-gray-200 pt-4">
            <div className="space-y-1">
              <Text className="text-sm font-medium text-gray-900">
                {t('browserPush.foregroundToggle')}
              </Text>
              <Text className="text-sm text-gray-500">
                {t('browserPush.foregroundDescription')}
              </Text>
            </div>
            <SwitchComponent
              isSelected={showForeground}
              onValueChange={handleForegroundToggle}
            />
          </div>
        )}

      </div>
    </HorizontalFormBlockWrapper>
  );
}

// ============================================================
// Error State
// ============================================================

function ErrorState({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations('common.account.settings.notificationSettings');

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('title')}
        titleClassName="text-xl font-semibold"
        description={t('description')}
      />
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Text className="mb-4 text-gray-500">{t('loadError')}</Text>
        <Button variant="outline" onClick={onRetry}>
          {t('retry')}
        </Button>
      </div>
    </div>
  );
}

// ============================================================
// Main Component
// ============================================================

/**
 * Notification Settings View
 * Allows users to configure their notification preferences for email, in-app, and push channels.
 * Includes browser push subscription management with permission handling.
 */
export default function NotificationSettingsView() {
  const t = useTranslations('common.account.settings.notificationSettings');
  const { entity } = useAuth();
  const { isSubscribed: isBrowserSubscribed } = useWebPush();

  const {
    preferences,
    isLoading,
    isError,
    refetch,
    updateEmailPreference,
    updateInappPreference,
    updatePushPreference,
    isUpdating,
  } = useNotificationPreferences();

  const userCategory: UserCategory = useMemo(() => {
    if (entity.isStudent) return 'student';
    if (entity.isInstructor) return 'instructor';
    return 'admin';
  }, [entity.isStudent, entity.isInstructor]);

  // Role-based notification type filtering (must be before early returns to satisfy hooks rules):
  // - Admins: only platformUpdates (booking/schedule notifications target students & instructors, not admins)
  // - Instructors: all types (they teach lessons, receive booking requests, schedule changes)
  const lessonReminderTypes: NotificationType[] = useMemo(() => {
    if (userCategory === 'admin') return [];
    return ['upcomingLessons', 'lessonConfirmations', 'scheduleChanges'];
  }, [userCategory]);

  const platformTypes: NotificationType[] = useMemo(() => ['platformUpdates'], []);

  if (isLoading) {
    return <NotificationSettingsSkeleton />;
  }

  if (isError || !preferences) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const { emailEnabled, inappEnabled, pushEnabled, email, inapp, push } =
    preferences;

  return (
    <div className="@container">
      {/* Header */}
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('title')}
        titleClassName="text-xl font-semibold"
        description={t('description')}
      />

      {/* Browser Push Notifications Section */}
      <BrowserPushSection />

      {/* Lesson Reminders Section — only for instructors (admins don't receive these) */}
      {lessonReminderTypes.length > 0 && (
        <NotificationSection
          titleKey="lessonReminders.title"
          descriptionKey="lessonReminders.description"
          icon={<PiCalendar className="h-5 w-5" />}
        >
          {lessonReminderTypes.map((type) => (
            <NotificationTypeRow
              key={type}
              notificationType={type}
              userCategory={userCategory}
              emailEnabled={email[type]}
              inappEnabled={inapp[type]}
              pushEnabled={push[type]}
              masterEmailDisabled={!emailEnabled}
              masterInappDisabled={!inappEnabled}
              masterPushDisabled={!pushEnabled || !isBrowserSubscribed}
              onEmailChange={(enabled) => updateEmailPreference(type, enabled)}
              onInappChange={(enabled) => updateInappPreference(type, enabled)}
              onPushChange={(enabled) => updatePushPreference(type, enabled)}
              isUpdating={isUpdating}
            />
          ))}
        </NotificationSection>
      )}

      {/* Platform Updates Section */}
      <NotificationSection
        titleKey="platform.title"
        descriptionKey="platform.description"
        icon={<PiMegaphone className="h-5 w-5" />}
      >
        {platformTypes.map((type) => (
          <NotificationTypeRow
            key={type}
            notificationType={type}
            userCategory={userCategory}
            emailEnabled={email[type]}
            inappEnabled={inapp[type]}
            pushEnabled={push[type]}
            masterEmailDisabled={!emailEnabled}
            masterInappDisabled={!inappEnabled}
            masterPushDisabled={!pushEnabled || !isBrowserSubscribed}
            onEmailChange={(enabled) => updateEmailPreference(type, enabled)}
            onInappChange={(enabled) => updateInappPreference(type, enabled)}
            onPushChange={(enabled) => updatePushPreference(type, enabled)}
            isUpdating={isUpdating}
            isPlatformType
          />
        ))}
      </NotificationSection>
    </div>
  );
}
