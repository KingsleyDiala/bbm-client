'use client';

import cn from '@/utils/class-names';

export type LabelDotSize = 'xs' | 'sm' | 'md' | 'lg';

export interface LabelDotProps {
  /** The color class (e.g., 'bg-blue-500') */
  color?: string;
  /** Size variant */
  size?: LabelDotSize;
  /** Additional class names */
  className?: string;
}

const sizeClasses: Record<LabelDotSize, string> = {
  xs: 'h-1.5 w-1.5',
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
};

/**
 * LabelDot - A small colored circle component for displaying label colors
 *
 * @example
 * <LabelDot color="bg-blue-500" size="md" />
 */
export function LabelDot({ color, size = 'md', className }: LabelDotProps) {
  return (
    <span
      className={cn(
        'inline-block flex-shrink-0 rounded-full',
        sizeClasses[size],
        color || 'bg-gray-500',
        className
      )}
      aria-hidden="true"
    />
  );
}

export default LabelDot;
