'use client';

import { Skeleton } from '@/components/ui/skeleton';
import cn from '@/utils/class-names';

interface SessionCardSkeletonProps {
  /** Additional class names */
  className?: string;
}

/**
 * Skeleton loading placeholder for SessionCard
 * Matches the layout of SessionCard for smooth loading transitions
 */
export function SessionCardSkeleton({ className }: SessionCardSkeletonProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-4 rounded-xl border border-gray-200 bg-gray-0 p-4',
        className
      )}
    >
      {/* Device Icon Skeleton */}
      <Skeleton className="h-12 w-12 shrink-0 rounded-full" />

      {/* Session Info Skeleton */}
      <div className="min-w-0 flex-1 space-y-2">
        {/* Device Name */}
        <Skeleton className="h-5 w-40" />

        {/* Browser and OS */}
        <Skeleton className="h-4 w-32" />

        {/* Location */}
        <Skeleton className="h-4 w-28" />

        {/* Last Active */}
        <Skeleton className="h-4 w-24" />
      </div>

      {/* Button Skeleton */}
      <Skeleton className="h-8 w-20 shrink-0 rounded-md" />
    </div>
  );
}

/**
 * Render multiple skeleton cards
 */
export function SessionCardSkeletonList({
  count = 2,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SessionCardSkeleton key={i} />
      ))}
    </div>
  );
}

export default SessionCardSkeleton;
