'use client';

import { Skeleton } from '@/components/ui/skeleton';
import cn from '@/utils/class-names';

export interface EmailItemSkeletonProps {
  /** Custom class name */
  className?: string;
}

/**
 * Single email item skeleton for loading state
 */
export function EmailItemSkeleton({ className }: EmailItemSkeletonProps) {
  return (
    <div
      className={cn(
        'flex gap-3 border-b border-gray-200 px-4 py-3',
        className
      )}
    >
      {/* Checkbox space + Avatar */}
      <div className="flex flex-shrink-0 items-start gap-3">
        {/* Checkbox placeholder */}
        <div className="h-10 w-6" />

        {/* Avatar skeleton */}
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-2">
        {/* First row: Name + time */}
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-12" />
        </div>

        {/* Second row: Subject */}
        <Skeleton className="h-4 w-3/4" />

        {/* Third row: Preview */}
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3 w-full max-w-[200px]" />
          <div className="flex gap-1">
            <Skeleton className="h-2 w-2 rounded-full" />
            <Skeleton className="h-2 w-2 rounded-full" />
          </div>
        </div>
      </div>

      {/* Star placeholder */}
      <div className="flex flex-shrink-0 items-start pt-1">
        <Skeleton className="h-4 w-4" />
      </div>
    </div>
  );
}

export interface EmailListSkeletonProps {
  /** Number of skeleton items to show */
  count?: number;
  /** Custom class name */
  className?: string;
}

/**
 * List of email item skeletons for loading state
 */
export function EmailListSkeleton({
  count = 5,
  className,
}: EmailListSkeletonProps) {
  return (
    <div className={cn('flex flex-col', className)}>
      {/* Header skeleton */}
      <div className="flex-shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-8 w-8 rounded" />
        </div>

        {/* Search skeleton */}
        <Skeleton className="h-9 w-full rounded-md" />
      </div>

      {/* Toolbar skeleton */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 py-2">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-6 w-6" />
        </div>
      </div>

      {/* Email items skeleton */}
      {Array.from({ length: count }).map((_, index) => (
        <EmailItemSkeleton key={index} />
      ))}
    </div>
  );
}

export default EmailItemSkeleton;
