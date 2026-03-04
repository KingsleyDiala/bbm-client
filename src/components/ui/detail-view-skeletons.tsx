import React from 'react';
import cn from '@/utils/class-names';
import { Skeleton } from './skeleton';
import SimpleBar from './simplebar';

/**
 * Detail View Header Skeleton
 * Matches the structure of StudentDetailHeader/InstructorDetailHeader/BenefactorDetailHeader
 */
export function DetailViewHeaderSkeleton({
  className,
  showDocumentsButton = false,
}: {
  className?: string;
  showDocumentsButton?: boolean;
}) {
  return (
    <div className={cn('flex items-center justify-between pb-3', className)}>
      {/* Left side - Name and ID */}
      <div className="flex flex-col justify-center gap-2">
        <Skeleton className="h-8 w-[280px]" />
        <Skeleton className="h-4 w-[120px]" />
      </div>

      {/* Right side - Action buttons */}
      <div className="flex items-center gap-3">
        {/* Refresh button */}
        <Skeleton className="h-10 w-10 rounded-md" />
        {/* Documents button (optional) */}
        {showDocumentsButton && (
          <Skeleton className="h-10 w-[180px] rounded-md" />
        )}
        {/* Add button group */}
        <Skeleton className="h-10 w-[140px] rounded-md" />
      </div>
    </div>
  );
}

/**
 * Detail View Footer Skeleton
 * Matches the structure of Footer components
 */
export function DetailViewFooterSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-end border-t border-gray-200 pt-3',
        className
      )}
    >
      <div className="flex items-center gap-3">
        {/* Close button */}
        <Skeleton className="h-10 w-[100px] rounded-md" />
        {/* Edit button */}
        <Skeleton className="h-10 w-[110px] rounded-md" />
      </div>
    </div>
  );
}

/**
 * Profile Card Skeleton
 * Matches the structure of ProfileCard component
 */
export function ProfileCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 px-[20px] py-[40px] dark:bg-gray-50',
        className
      )}
    >
      {/* Avatar */}
      <Skeleton className="h-[130px] w-[130px] rounded-full" />

      {/* Name and details */}
      <div className="flex w-full flex-col items-center gap-2 text-center">
        <Skeleton className="h-7 w-[180px]" />
        <Skeleton className="h-4 w-[120px]" />
        <Skeleton className="h-4 w-[80px]" />

        {/* Icons */}
        <div className="flex items-center justify-center gap-4">
          <Skeleton className="h-5 w-5 rounded-full" />
          <Skeleton className="h-5 w-5 rounded-full" />
        </div>

        {/* Address */}
        <Skeleton className="h-4 w-[200px]" />
        <Skeleton className="h-4 w-[150px]" />
      </div>

      {/* Button */}
      <Skeleton className="mt-5 h-10 w-[70%] rounded-md" />
    </div>
  );
}

/**
 * Disclosure Panel Skeleton (Balance, Personal Info, etc.)
 * Matches the structure of disclosure-based widgets
 */
export function DisclosurePanelSkeleton({
  className,
  rows = 3,
  showHeader = true,
}: {
  className?: string;
  rows?: number;
  showHeader?: boolean;
}) {
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50',
        className
      )}
    >
      {/* Header */}
      {showHeader && (
        <div className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 dark:bg-gray-100">
          <Skeleton className="h-5 w-[150px]" />
          <Skeleton className="h-5 w-5" />
        </div>
      )}

      {/* Content rows */}
      <div className="flex flex-col gap-3 px-5 py-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <Skeleton className="h-4 w-[100px]" />
            <Skeleton className="h-4 w-[80px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Balance Card Skeleton
 * Specific skeleton for the balance widget in sidebar
 */
export function BalanceCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 dark:bg-gray-50 xl:w-full',
        className
      )}
    >
      {/* Header */}
      <div className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 dark:bg-gray-100">
        <Skeleton className="h-5 w-[120px]" />
        <Skeleton className="h-5 w-5" />
      </div>

      {/* Balance rows */}
      <div className="w-full px-5 pb-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-[80px]" />
            <Skeleton className="h-4 w-[60px]" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-[60px]" />
            <Skeleton className="h-4 w-[60px]" />
          </div>
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-[100px]" />
            <Skeleton className="h-4 w-[60px]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Availability Card Skeleton
 * For instructor's availability widget
 */
export function AvailabilityCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative flex h-fit min-w-[350px] flex-col items-center gap-3 rounded-lg bg-gray-100 dark:bg-gray-50 xl:w-full',
        className
      )}
    >
      {/* Header */}
      <div className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 dark:bg-gray-100">
        <Skeleton className="h-5 w-[140px]" />
        <Skeleton className="h-5 w-5" />
      </div>

      {/* Availability grid */}
      <div className="w-full px-5 pb-5">
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <Skeleton className="h-3 w-6" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Full width content panel skeleton
 * For disclosure panels in the right content area
 */
export function ContentPanelSkeleton({
  className,
  rows = 6,
}: {
  className?: string;
  rows?: number;
}) {
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50',
        className
      )}
    >
      {/* Header */}
      <div className="flex w-full items-center justify-between rounded-lg border-b bg-gray-200 px-5 py-3 dark:bg-gray-100">
        <Skeleton className="h-5 w-[180px]" />
        <Skeleton className="h-5 w-5" />
      </div>

      {/* Content grid - mimics the 2-3 column flex-wrap layout */}
      <div className="relative flex flex-wrap justify-between gap-4 px-5 py-6">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex w-[30%] min-w-[350px] items-center gap-2"
          >
            <Skeleton className="h-4 w-[40%]" />
            <Skeleton className="h-4 w-[50%]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Collapsed disclosure panel skeleton (header-only)
 * Matches collapsed Disclosure panels in vehicle/student detail views
 */
export function CollapsedPanelSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-50',
        className
      )}
    >
      <div className="flex w-full items-center justify-between rounded-lg bg-gray-200 px-5 py-3 dark:bg-gray-100">
        <Skeleton className="h-5 w-[180px]" />
        <Skeleton className="h-5 w-5" />
      </div>
    </div>
  );
}

/**
 * Vehicle Details Skeleton
 * Matches the actual vehicle detail body layout:
 * - BasicInformation (open, 10 fields)
 * - TechnicalDetails (open, 9 fields)
 * - AvailabilityExceptions (collapsed)
 * - MaintenanceLogs (collapsed)
 * - IssueReports (collapsed)
 * - AuditTrail (collapsed)
 */
export function VehicleDetailsSkeleton() {
  return (
    <SimpleBar className="h-full">
      <div className="space-y-5 pb-5 @container">
        <ContentPanelSkeleton rows={10} />
        <ContentPanelSkeleton rows={9} />
        <CollapsedPanelSkeleton />
        <CollapsedPanelSkeleton />
        <CollapsedPanelSkeleton />
        <CollapsedPanelSkeleton />
      </div>
    </SimpleBar>
  );
}

/**
 * Full Detail View Body Skeleton
 * Complete skeleton for Student/Instructor/Benefactor detail views
 * Includes left sidebar and right content area
 */
export function DetailViewBodySkeleton({
  sidebarType = 'student',
  contentPanels = 4,
}: {
  sidebarType?: 'student' | 'instructor' | 'benefactor';
  contentPanels?: number;
}) {
  return (
    <div className="flex h-full w-full gap-5">
      <SimpleBar className="h-full w-full">
        <div className="flex w-full gap-5 pb-5">
          {/* Left sidebar */}
          <div className="hidden w-[350px] flex-shrink-0 xl:block">
            <div className="flex flex-col items-center gap-5">
              <ProfileCardSkeleton />
              {sidebarType === 'instructor' ? (
                <AvailabilityCardSkeleton />
              ) : (
                <BalanceCardSkeleton />
              )}
            </div>
          </div>

          {/* Right content */}
          <div className="w-full flex-1 xl:w-auto">
            {/* Mobile view - profile and balance inline */}
            <div className="mb-5 mt-5 flex h-fit w-full flex-col items-start gap-5 md:flex-row xl:mb-0 xl:hidden">
              <ProfileCardSkeleton />
              {sidebarType === 'instructor' ? (
                <AvailabilityCardSkeleton className="w-full min-w-5" />
              ) : (
                <BalanceCardSkeleton className="w-full min-w-5" />
              )}
            </div>

            {/* Content panels */}
            <div className="flex h-fit w-full flex-col items-center gap-5">
              {Array.from({ length: contentPanels }).map((_, i) => (
                <ContentPanelSkeleton key={i} rows={i === 0 ? 8 : 4} />
              ))}
            </div>
          </div>
        </div>
      </SimpleBar>
    </div>
  );
}
