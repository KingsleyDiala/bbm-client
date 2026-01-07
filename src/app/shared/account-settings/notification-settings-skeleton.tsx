'use client';

import { Skeleton } from '@/components/ui/skeleton';
import cn from '@/utils/class-names';
import HorizontalFormBlockWrapper from './horiozontal-block';

interface NotificationSettingsSkeletonProps {
  /** Additional class names */
  className?: string;
}

/**
 * Skeleton row for a notification type toggle
 */
function NotificationRowSkeleton() {
  return (
    <div className="flex items-center justify-between border-b border-gray-300 py-6 last:border-none last:pb-0">
      <div className="space-y-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      <Skeleton className="h-6 w-11 rounded-full" />
    </div>
  );
}

/**
 * Skeleton section for notification settings
 */
function NotificationSectionSkeleton({
  rows = 1,
}: {
  rows?: number;
}) {
  return (
    <HorizontalFormBlockWrapper
      title={<Skeleton className="h-5 w-40" />}
      description={<Skeleton className="h-4 w-56" />}
      descriptionClassName="max-w-[344px]"
    >
      <div className="col-span-2">
        {Array.from({ length: rows }).map((_, i) => (
          <NotificationRowSkeleton key={i} />
        ))}
      </div>
    </HorizontalFormBlockWrapper>
  );
}

/**
 * Full skeleton loading state for notification settings
 * Matches the layout of NotificationSettingsView
 */
export function NotificationSettingsSkeleton({
  className,
}: NotificationSettingsSkeletonProps) {
  return (
    <div className={cn('@container', className)}>
      {/* Header */}
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={<Skeleton className="h-7 w-56" />}
        titleClassName="text-xl font-semibold"
        description={<Skeleton className="h-4 w-72" />}
      />

      {/* Email Channel Section */}
      <NotificationSectionSkeleton rows={1} />

      {/* Lesson Reminders Section */}
      <NotificationSectionSkeleton rows={3} />

      {/* Platform Updates Section */}
      <NotificationSectionSkeleton rows={1} />
    </div>
  );
}

export default NotificationSettingsSkeleton;
