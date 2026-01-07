'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { PiCalendar, PiMegaphone } from 'react-icons/pi';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import HorizontalFormBlockWrapper from './horiozontal-block';
import { NotificationSettingsSkeleton } from './notification-settings-skeleton';
import { useNotificationPreferences } from '@/hooks/use-notification-preferences';
import { useAuth } from '@/hooks/use-auth';
import type { NotificationType } from '@/types/notification-preferences';

/** User category for role-specific translations */
type UserCategory = 'admin' | 'instructor' | 'student';

/** Channel option for button group */
type ChannelOption = 'none' | 'inapp' | 'email' | 'both';

interface ChannelButtonGroupProps {
  /** Current email enabled state */
  emailEnabled: boolean;
  /** Current in-app enabled state */
  inappEnabled: boolean;
  /** Master toggles disabled state */
  masterEmailDisabled: boolean;
  masterInappDisabled: boolean;
  /** Callbacks */
  onEmailChange: (enabled: boolean) => void;
  onInappChange: (enabled: boolean) => void;
  /** Whether update is in progress */
  isUpdating: boolean;
}

/**
 * Button group for selecting notification channels
 * Supports None, In-app, Email, or Both
 */
function ChannelButtonGroup({
  emailEnabled,
  inappEnabled,
  masterEmailDisabled,
  masterInappDisabled,
  onEmailChange,
  onInappChange,
  isUpdating,
}: ChannelButtonGroupProps) {
  const t = useTranslations('common.account.settings.notificationSettings');

  // Determine current selection
  const getCurrentOption = (): ChannelOption => {
    const effectiveEmail = emailEnabled && !masterEmailDisabled;
    const effectiveInapp = inappEnabled && !masterInappDisabled;

    if (effectiveEmail && effectiveInapp) return 'both';
    if (effectiveEmail) return 'email';
    if (effectiveInapp) return 'inapp';
    return 'none';
  };

  const currentOption = getCurrentOption();

  const handleOptionClick = (option: ChannelOption) => {
    if (isUpdating) return;

    switch (option) {
      case 'none':
        if (emailEnabled) onEmailChange(false);
        if (inappEnabled) onInappChange(false);
        break;
      case 'inapp':
        if (emailEnabled) onEmailChange(false);
        if (!inappEnabled) onInappChange(true);
        break;
      case 'email':
        if (!emailEnabled) onEmailChange(true);
        if (inappEnabled) onInappChange(false);
        break;
      case 'both':
        if (!emailEnabled) onEmailChange(true);
        if (!inappEnabled) onInappChange(true);
        break;
    }
  };

  const options: { key: ChannelOption; label: string }[] = [
    { key: 'none', label: t('channelOptions.none') },
    { key: 'inapp', label: t('channelOptions.inapp') },
    { key: 'email', label: t('channelOptions.email') },
    { key: 'both', label: t('channelOptions.both') },
  ];

  return (
    <div className="inline-flex gap-1">
      {options.map((option) => (
        <Button
          {...{ color: currentOption === option.key ? 'primary' : 'DEFAULT' }}
          key={option.key}
          variant={currentOption === option.key ? 'solid' : 'outline'}
          onClick={() => handleOptionClick(option.key)}
          disabled={isUpdating}
          className={cn(
            'min-w-[70px]',
            isUpdating && 'cursor-not-allowed opacity-50'
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

interface NotificationTypeRowProps {
  /** Notification type key */
  notificationType: NotificationType;
  /** User category for role-specific translations */
  userCategory: UserCategory;
  /** Email enabled state */
  emailEnabled: boolean;
  /** In-app enabled state */
  inappEnabled: boolean;
  /** Whether the master email toggle is disabled */
  masterEmailDisabled: boolean;
  /** Whether the master in-app toggle is disabled */
  masterInappDisabled: boolean;
  /** Callback when email toggle changes */
  onEmailChange: (enabled: boolean) => void;
  /** Callback when in-app toggle changes */
  onInappChange: (enabled: boolean) => void;
  /** Whether update is in progress */
  isUpdating: boolean;
  /** Whether this is a platform update (no role-specific translations) */
  isPlatformType?: boolean;
}

/**
 * Single notification type row with channel button group
 */
function NotificationTypeRow({
  notificationType,
  userCategory,
  emailEnabled,
  inappEnabled,
  masterEmailDisabled,
  masterInappDisabled,
  onEmailChange,
  onInappChange,
  isUpdating,
  isPlatformType = false,
}: NotificationTypeRowProps) {
  const t = useTranslations('common.account.settings.notificationSettings');

  // For platform updates, use non-role-specific translations
  const titleKey = isPlatformType
    ? `platform.${notificationType}.title`
    : `lessonReminders.${notificationType}.${userCategory}.title`;
  const descriptionKey = isPlatformType
    ? `platform.${notificationType}.description`
    : `lessonReminders.${notificationType}.${userCategory}.description`;

  return (
    <div className="flex items-center justify-between border-b border-gray-300 py-6 last:border-none last:pb-0">
      <div className="flex-1 space-y-1">
        <Text className="text-sm font-medium text-gray-900">{t(titleKey)}</Text>
        <Text className="text-sm text-gray-500">{t(descriptionKey)}</Text>
      </div>
      <ChannelButtonGroup
        emailEnabled={emailEnabled}
        inappEnabled={inappEnabled}
        masterEmailDisabled={masterEmailDisabled}
        masterInappDisabled={masterInappDisabled}
        onEmailChange={onEmailChange}
        onInappChange={onInappChange}
        isUpdating={isUpdating}
      />
    </div>
  );
}

interface NotificationSectionProps {
  /** Section title translation key */
  titleKey: string;
  /** Section description translation key (optional) */
  descriptionKey?: string;
  /** Icon component */
  icon: React.ReactNode;
  /** Children (notification type rows) */
  children: React.ReactNode;
}

/**
 * Section wrapper for grouped notification types
 */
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

/**
 * Error state component with retry button
 */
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

/**
 * Notification Settings View
 * Allows users to configure their notification preferences for email and in-app channels
 * Shows role-specific descriptions based on the user's entity type
 */
export default function NotificationSettingsView() {
  const t = useTranslations('common.account.settings.notificationSettings');
  const { entity } = useAuth();

  const {
    preferences,
    isLoading,
    isError,
    refetch,
    updateEmailPreference,
    updateInappPreference,
    isUpdating,
  } = useNotificationPreferences();

  // Determine user category for role-specific translations
  const userCategory: UserCategory = useMemo(() => {
    if (entity.isStudent) return 'student';
    if (entity.isInstructor) return 'instructor';
    return 'admin';
  }, [entity.isStudent, entity.isInstructor]);

  // Show skeleton while loading
  if (isLoading) {
    return <NotificationSettingsSkeleton />;
  }

  // Show error state with retry
  if (isError || !preferences) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const { emailEnabled, inappEnabled, email, inapp } = preferences;

  // Notification types grouped by section
  const lessonReminderTypes: NotificationType[] = [
    'upcomingLessons',
    'lessonConfirmations',
    'scheduleChanges',
  ];

  const platformTypes: NotificationType[] = ['platformUpdates'];

  return (
    <div className="@container">
      {/* Header */}
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('title')}
        titleClassName="text-xl font-semibold"
        description={t('description')}
      />

      {/* Lesson Reminders Section */}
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
            masterEmailDisabled={!emailEnabled}
            masterInappDisabled={!inappEnabled}
            onEmailChange={(enabled) => updateEmailPreference(type, enabled)}
            onInappChange={(enabled) => updateInappPreference(type, enabled)}
            isUpdating={isUpdating}
          />
        ))}
      </NotificationSection>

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
            masterEmailDisabled={!emailEnabled}
            masterInappDisabled={!inappEnabled}
            onEmailChange={(enabled) => updateEmailPreference(type, enabled)}
            onInappChange={(enabled) => updateInappPreference(type, enabled)}
            isUpdating={isUpdating}
            isPlatformType
          />
        ))}
      </NotificationSection>
    </div>
  );
}
